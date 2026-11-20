import "server-only";
import { countyCode } from "@/lib/counties";
import type {
  FgoClient,
  FgoContinutItem,
  FgoEmitereResponse,
  FgoPrintResponse,
  FgoSimpleResponse,
} from "./types";

/**
 * FGO API v2 — https://api.fgo.ro/docs (OpenAPI: /docs/openapi/v2.json).
 *
 * Înlocuiește v1 (depreciat). Diferențe care contează aici:
 *   • Autentificare cu cheie Bearer + antetele Fgo-Cod-Unic și, la
 *     operațiile care schimbă o factură, Fgo-Url-Platforma. Fără hash SHA-1.
 *   • Cota TVA e coeficient (0.21), județul e cod („GL”), nu nume.
 *   • Reducerea e o linie „Discount” legată de un articol anume.
 *   • Emiterea întoarce doar serie + număr; linkul PDF se cere separat.
 *   • Erorile vin ca application/problem+json.
 *
 * Funcțiile primesc și întorc aceleași forme ca v1 (client.ts), ca adminul
 * să nu știe pe ce versiune rulează.
 */

const TEST_BASE = "https://api-testuat.fgo.ro";
const PROD_BASE = "https://api.fgo.ro";

export function isFgoV2Enabled(): boolean {
  return !!process.env.FGO_API_KEY?.trim();
}

function env(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Lipsește ${name} pentru FGO API v2.`);
  return v;
}

/** Cheile de test încep cu `fgo_test_`; altfel producție. Suprascris de FGO_V2_BASE_URL. */
function baseUrl(): string {
  const explicit = process.env.FGO_V2_BASE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  return env("FGO_API_KEY").startsWith("fgo_test_") ? TEST_BASE : PROD_BASE;
}

type Problem = {
  title?: string;
  detail?: string | null;
  motiv?: { cod?: string; mesaj?: string; args?: Record<string, unknown> };
  validation_errors?: Array<{
    pointer?: string;
    name?: string;
    issues?: Array<{ message?: string }>;
  }>;
};

/** Un mesaj citibil din problem+json, ca să apară în admin. */
function problemMessage(status: number, p: Problem | null): string {
  if (!p) return `FGO a răspuns ${status}.`;
  if (p.motiv?.cod === "factura_duplicata") {
    const a = p.motiv.args ?? {};
    return `Există deja factura ${a.serie ?? ""} ${a.numar ?? ""} pentru comanda asta.`.replace(/\s+/g, " ");
  }
  const fields = (p.validation_errors ?? [])
    .map((v) => `${v.pointer ?? v.name ?? "?"}: ${(v.issues ?? []).map((i) => i.message).join(", ")}`)
    .join("; ");
  return [p.motiv?.mesaj ?? p.detail ?? p.title ?? `Eroare ${status}`, fields]
    .filter(Boolean)
    .join(" — ");
}

async function call<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  opts: { body?: unknown; platform?: boolean } = {},
): Promise<{ ok: true; data: T } | { ok: false; message: string }> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${env("FGO_API_KEY")}`,
    "Fgo-Cod-Unic": env("FGO_COD_UNIC").replace(/\D/g, ""),
    Accept: "application/json",
  };
  if (opts.platform) headers["Fgo-Url-Platforma"] = env("FGO_PLATFORMA_URL");
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";

  const url = `${baseUrl()}${path}`;
  console.log(`[FGO v2] ${method} ${url}`);
  const res = await fetch(url, {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    cache: "no-store",
  });
  const raw = await res.text();
  let parsed: unknown = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  if (!res.ok) {
    console.error(`[FGO v2] ${res.status}`, raw.slice(0, 2000));
    return { ok: false, message: problemMessage(res.status, parsed as Problem | null) };
  }
  return { ok: true, data: (parsed as { data: T } | null)?.data as T };
}

const seg = (s: string) => encodeURIComponent(s);
const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;

/* ─── Conversie din formele v1 (build-invoice.ts) ─────────────── */

function toV2Client(c: FgoClient) {
  return {
    tip: c.Tip,
    cod_unic: c.CodUnic?.trim() || null,
    denumire: c.Denumire,
    nr_reg_com: c.NrRegCom || null,
    email: c.Email || null,
    telefon: c.Telefon || null,
    tara: "Romania",
    cod_judet: countyCode(c.Judet) ?? null,
    localitate: c.Localitate || null,
    adresa: c.Adresa || null,
    cont_bancar: c.ContBancar || null,
  };
}

type V2Articol = {
  tip?: "Articol" | "Discount";
  nr_crt: number;
  nr_crt_articol?: number;
  cod_articol?: string | null;
  denumire: string;
  um: string;
  nr_produse: number;
  pret_total: number;
  cota_tva: number;
};

/**
 * Liniile v1 → articole v2. Reducerea de voucher (în v1 o linie negativă
 * pe toată comanda) devine linii „Discount”, împărțite pe vinuri
 * proporțional cu valoarea lor — v2 cere ca fiecare reducere să aparțină
 * unui articol. Ultimul vin preia restul de rotunjire, ca suma să fie exactă.
 */
function toV2Articole(items: FgoContinutItem[]): V2Articol[] {
  const isDiscount = (it: FgoContinutItem) => it.CodArticol === "VOUCHER" || (it.PretTotal ?? 0) < 0;
  const regular = items.filter((it) => !isDiscount(it));
  const discountTotal = -items
    .filter(isDiscount)
    .reduce((sum, it) => sum + (it.PretTotal ?? 0), 0);

  const articole: V2Articol[] = regular.map((it, i) => ({
    nr_crt: i + 1,
    cod_articol: it.CodArticol ?? null,
    denumire: it.Denumire,
    um: it.UM,
    nr_produse: it.NrProduse,
    pret_total: round(it.PretTotal ?? (it.PretUnitar ?? 0) * it.NrProduse, 2),
    cota_tva: round(it.CotaTVA / 100, 4),
  }));

  if (discountTotal > 0) {
    // Vinurile = articolele cu TVA standard, fără transport și SGR.
    const wines = articole.filter(
      (a) => a.cod_articol !== "SHIPPING" && a.cod_articol !== "SGR" && a.cota_tva > 0,
    );
    const base = wines.reduce((s, a) => s + a.pret_total, 0);
    let left = round(discountTotal, 2);
    wines.forEach((w, i) => {
      const share =
        i === wines.length - 1 ? left : round((discountTotal * w.pret_total) / base, 2);
      left = round(left - share, 2);
      if (share <= 0) return;
      articole.push({
        tip: "Discount",
        nr_crt: articole.length + 1,
        nr_crt_articol: w.nr_crt,
        denumire: "Reducere voucher",
        um: w.um,
        nr_produse: 1,
        pret_total: -share,
        cota_tva: w.cota_tva,
      });
    });
  }
  return articole;
}

/* ─── Operații, în formele v1 ─────────────────────────────────── */

async function downloadLink(serie: string, numar: string): Promise<string | null> {
  const r = await call<{ link: string }>(
    "POST",
    `/v2/facturi/${seg(serie)}/${seg(numar)}/genereaza-link-de-descarcare`,
  );
  return r.ok ? r.data.link : null;
}

export async function emitereFacturaV2(payload: {
  client: FgoClient;
  continut: FgoContinutItem[];
  idExtern?: string;
  text?: string;
  explicatii?: string;
  dataEmitere?: string;
  dataScadenta?: string;
}): Promise<FgoEmitereResponse> {
  const serie = env("FGO_SERIE");
  const issued = await call<{ serie: string; numar: string }>("POST", "/v2/facturi", {
    platform: true,
    body: {
      serie,
      valuta: "RON",
      tip_factura: "F",
      // Aceeași comandă nu primește două facturi, chiar la dublu-click.
      verificare_duplicat: true,
      ...(payload.idExtern ? { id_extern: payload.idExtern.slice(0, 36) } : {}),
      ...(payload.text ? { text: payload.text } : {}),
      ...(payload.explicatii ? { explicatii: payload.explicatii } : {}),
      ...(payload.dataEmitere ? { data_emitere: payload.dataEmitere } : {}),
      ...(payload.dataScadenta ? { data_scadenta: payload.dataScadenta } : {}),
      client: toV2Client(payload.client),
      articole: toV2Articole(payload.continut),
    },
  });
  if (!issued.ok) return { Success: false, Message: issued.message };

  const { serie: s, numar } = issued.data;
  // Linkul PDF e o operație separată în v2. Dacă pică, factura e totuși
  // emisă — întoarcem succes cu link gol, adminul îl poate cere din nou.
  const link = (await downloadLink(s, numar)) ?? "";
  return { Success: true, Factura: { Serie: s, Numar: numar, Link: link } };
}

export async function printFacturaV2(args: { serie: string; numar: string }): Promise<FgoPrintResponse> {
  const link = await downloadLink(args.serie, args.numar);
  if (!link) return { Success: false, Message: "Nu am putut genera linkul PDF." };
  return { Success: true, Factura: { Serie: args.serie, Numar: args.numar, Link: link } };
}

export async function anulareFacturaV2(args: { serie: string; numar: string }): Promise<FgoSimpleResponse> {
  const r = await call<null>(
    "POST",
    `/v2/facturi/${seg(args.serie)}/${seg(args.numar)}/anuleaza`,
    { platform: true },
  );
  return r.ok ? { Success: true } : { Success: false, Message: r.message };
}

export async function stergereFacturaV2(args: { serie: string; numar: string }): Promise<FgoSimpleResponse> {
  const r = await call<null>(
    "DELETE",
    `/v2/facturi/${seg(args.serie)}/${seg(args.numar)}`,
    { platform: true },
  );
  return r.ok ? { Success: true } : { Success: false, Message: r.message };
}
