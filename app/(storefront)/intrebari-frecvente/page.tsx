import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Footer } from "@/components/landing/footer";
import { JsonLd } from "@/components/seo/json-ld";
import { pageOpenGraph } from "@/lib/seo/open-graph";
import { robotsFor } from "@/lib/seo/hidden-pages";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { FREE_SHIPPING_THRESHOLD_RON, ZONE_PRICES } from "@/lib/shipping";

const PATH = "/intrebari-frecvente";

const DESCRIPTION =
  "La ce temperatură se servește Fetească Regală, Fetească Neagră și Riesling Italian, cu ce mâncare se potrivesc, cât rezistă o sticlă deschisă, ce înseamnă DOC-CMD și demisec.";

export const metadata: Metadata = {
  title: "Întrebări frecvente",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: robotsFor(PATH),
  openGraph: pageOpenGraph({
    url: PATH,
    title: "Întrebări frecvente · Domeniul Locus",
    description: DESCRIPTION,
  }),
};

const COURIER_RON = ZONE_PRICES["fancourier-standard"]["restul-tarii"];
const FANBOX_RON = ZONE_PRICES["fancourier-fanbox"]["restul-tarii"];

/**
 * Răspunsurile sunt text simplu cu linkuri în forma [text](/cale): aceeași
 * sursă dă și pagina, și textul curat pentru FAQPage (JSON-LD), pe care îl
 * citesc Google și asistenții AI.
 *
 * Valorile per vin (temperatură, decantare, pahar, potrivire, păstrare) sunt
 * cele din fișele produselor din admin — dacă le schimbi acolo, schimbă-le
 * și aici. Prețurile de livrare vin din lib/shipping.ts.
 */
type Faq = { q: string; a: string };
type Group = { id: string; title: string; items: Faq[] };

const GROUPS: Group[] = [
  {
    id: "servire",
    title: "Servire",
    items: [
      {
        q: "La ce temperatură se servește vinul?",
        a: `Albele, mai reci: [Fetească Regală](/vinuri/feteasca-regala-cuvinte) la 8–10°C, [Riesling Italian](/vinuri/riesling-italian-cuvinte) la 8–12°C. [Fetească Neagră](/vinuri/feteasca-neagra-cuvinte) la 14–16°C — mai rece decât camera, nu la temperatura ei. Un alb scos din frigider are cam 5°C: lasă-l 10 minute pe masă. Un roșu ținut în casă, vara, are nevoie de 15–20 de minute la frigider.`,
      },
      {
        q: "Trebuie decantată Fetească Neagră?",
        a: `Ajută. Deschide sticla sau toarn-o într-un decantor cu 20–30 de minute înainte: vinul are 14,9%, structură amplă și taninuri care se așază la aer. Albele nu au nevoie de decantare — se servesc direct din sticla rece.`,
      },
      {
        q: "În ce pahar se servește?",
        a: `Fetească Regală, într-un pahar de alb mediu. Riesling Italian, într-un pahar înalt și îngust, de Riesling, care păstrează prospețimea. Fetească Neagră, într-un pahar larg, tip Burgundia, care lasă aromele să se deschidă. Umple paharul cam o treime.`,
      },
    ],
  },
  {
    id: "vin-si-mancare",
    title: "Vin și mâncare",
    items: [
      {
        q: "Cu ce mâncare se potrivește Fetească Regală?",
        a: `Carne albă, paste, risotto, brânzeturi cremoase, pește alb la grătar. Merge și ca aperitiv, lângă crudități. E demisec, cu note de flori albe, fructe galbene și miere, așa că suportă și preparate ușor condimentate. Vezi [Fetească Regală cuvinte](/vinuri/feteasca-regala-cuvinte) și [Fetească Regală semne](/vinuri/feteasca-regala-semne).`,
      },
      {
        q: "Cu ce mâncare se potrivește Fetească Neagră?",
        a: `Carne roșie, vânat, preparate condimentate, brânzeturi maturate. Funcționează foarte bine cu mâncarea românească: tocăniță, sarmale, friptură la tavă. Evită deserturile foarte dulci și mâncarea foarte iute — acoperă vinul. Vezi [Fetească Neagră cuvinte](/vinuri/feteasca-neagra-cuvinte).`,
      },
      {
        q: "Cu ce mâncare se potrivește Riesling Italian?",
        a: `Preparate ușoare: pește, fructe de mare, salate, brânzeturi fine. E sec, cu aciditate vie, citrice și măr verde, deci merge și cu sushi, ceviche sau mâncare asiatică. Vezi [Riesling Italian cuvinte](/vinuri/riesling-italian-cuvinte) și [Riesling Italian semne](/vinuri/riesling-italian-semne).`,
      },
    ],
  },
  {
    id: "pastrare",
    title: "Păstrare",
    items: [
      {
        q: "Cât rezistă o sticlă de vin deschisă?",
        a: `Închisă la loc și ținută la frigider: albele 2–3 zile, roșul 3–5 zile. La cuvinte, dopul de sticlă se pune la loc și închide etanș; la semne, pune dopul de plută înapoi sau folosește un dop de vin. Fetească Neagră, cu structura ei, rezistă bine spre capătul de sus al intervalului. După prima zi vinul se schimbă puțin — e normal. Dacă miroase a oțet sau culoarea s-a închis vizibil, s-a oxidat.`,
      },
      {
        q: "Cum păstrez sticlele acasă?",
        a: `Într-un loc răcoros, întunecat și cu temperatură constantă — o cămară, un dulap departe de aragaz și calorifer. Ideal între 10 și 15°C; mai important decât cifra e să nu varieze mult. Sticlele [semne](/semne) au dop de plută: ține-le culcate, ca dopul să rămână umed și să nu lase aer să intre. Sticlele [cuvinte](/cuvinte) au dop de sticlă, care nu se usucă — pot sta și în picioare. Lumina strică mai repede albele.`,
      },
      {
        q: "Cât timp pot ține vinul înainte să-l deschid?",
        a: `Fetească Regală e cel mai bună în 2–3 ani de la recoltă, Riesling Italian în 2–4 ani. Fetească Neagră poate evolua 4–6 ani. Toate vinurile de acum sunt din recolta 2025.`,
      },
    ],
  },
  {
    id: "despre-vinuri",
    title: "Despre vinuri",
    items: [
      {
        q: "Ce înseamnă DOC-CMD pe etichetă?",
        a: `Denumire de Origine Controlată — Cules la Maturitate Deplină. DOC înseamnă că strugurii vin dintr-o zonă delimitată, aici Panciu, și că vinul respectă regulile ei. CMD înseamnă că strugurii au fost culeși copți, cu cel puțin 187 de grame de zahăr pe litru de must. E prima treaptă a vinurilor cu denumire de origine din România; urmează CT (cules târziu) și CIB (cules la înnobilarea boabelor).`,
      },
      {
        q: "Ce înseamnă vin demisec? E dulce?",
        a: `Nu e dulce. Demisec înseamnă că în vin a rămas puțin zahăr din strugure, între 4 și 12 grame pe litru (regula europeană). Se simte ca rotunjime, nu ca dulceață. Sec înseamnă cel mult 4 grame pe litru. Fetească Regală și Fetească Neagră sunt demiseci, Riesling Italian e sec.`,
      },
      {
        q: "Care e diferența dintre cuvinte și semne?",
        a: `Vinul din sticlă e același: aceleași soiuri, din același loc — Buciumeni, DOC-CMD Panciu. Diferă eticheta și dopul: [cuvinte](/cuvinte) are eticheta tipografică, minimalistă, și dop de sticlă; [semne](/semne) poartă pe etichetă coordonate, relief și simboluri, și are dop de plută.`,
      },
      {
        q: "De ce scrie „conține sulfiți” pe sticlă?",
        a: `Mențiunea e obligatorie în Uniunea Europeană pentru orice vin cu peste 10 mg de sulfiți pe litru, adică practic pentru toate. O parte apar natural, din fermentație; o cantitate mică se adaugă ca să protejeze vinul de oxidare. Legea limitează cantitatea maximă. Dacă ai o sensibilitate cunoscută la sulfiți, întreabă-ți medicul.`,
      },
      {
        q: "Unde se face vinul?",
        a: `În Buciumeni, județul Galați, între podgoriile Panciu și Nicorești. Vinurile poartă denumirea de origine DOC-CMD Panciu și sunt făcute din soiurile locului: Fetească Regală, Fetească Neagră și Riesling Italian. Povestea e pe pagina [Despre noi](/despre).`,
      },
    ],
  },
  {
    id: "comanda",
    title: "Comandă și livrare",
    items: [
      {
        q: "Cât durează și cât costă livrarea?",
        a: `2–4 zile lucrătoare, prin FanCourier, în toată România. Curier la ușă ${COURIER_RON} lei sau locker FANbox ${FANBOX_RON} lei. Peste ${FREE_SHIPPING_THRESHOLD_RON} lei, livrarea e gratuită. Detalii pe pagina [Livrare](/livrare).`,
      },
      {
        q: "Pot cumpăra vin direct de la cramă?",
        a: `Momentan vindem doar online, aici pe site, cu livrare în toată țara. Pentru restaurante, vinoteci și comenzi mari, scrie-ne la office@domeniul-locus.ro.`,
      },
      {
        q: "Pot returna vinul?",
        a: `Da, în 14 zile de la primire, dacă sticlele sunt sigilate și nedeteriorate. Sticlele desfăcute nu se pot returna. Dacă un colet ajunge spart, sună-ne în 24 de ore și trimitem altă sticlă sau returnăm banii. Pașii sunt pe pagina [Retur](/retur).`,
      },
      {
        q: "Pot primi factură pe firmă?",
        a: `Da. La comandă alegi „Persoană juridică” și completezi denumirea și CUI-ul. Factura e electronică și ajunge pe email și în SPV. Restul pașilor sunt în [Cum cumperi](/cum-cumperi).`,
      },
      {
        q: "Cine poate cumpăra vin de pe site?",
        a: `Doar persoanele de peste 18 ani. Confirmi vârsta la intrarea pe site și din nou la plasarea comenzii.`,
      },
    ],
  },
];

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function plain(text: string): string {
  return text.replace(LINK, "$1");
}

function rich(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    out.push(text.slice(last, m.index));
    out.push(
      <Link key={m.index} href={m[2]} className="inline-link">
        {m[1]}
      </Link>,
    );
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

function faqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) =>
      g.items.map((it) => ({
        "@type": "Question",
        name: it.q,
        acceptedAnswer: { "@type": "Answer", text: plain(it.a) },
      })),
    ),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function IntrebariFrecventePage() {

  return (
    <>
      <JsonLd
        data={[
          faqSchema(),
          breadcrumbSchema([
            { name: "Acasă", path: "/" },
            { name: "Întrebări frecvente", path: PATH },
          ]),
        ]}
      />
      <main className="faq-page">
        <header className="faq-hero">
          <Image
            src="/photos/dining-setup.webp"
            alt=""
            fill
            priority
            fetchPriority="high"
            sizes="100vw"
            className="faq-hero-img"
          />
          <div className="faq-hero-inner container-locus">
            <div className="faq-hero-main">
              <div className="eyebrow">Întrebări frecvente</div>
              <h1 className="faq-title">Despre vin, pe scurt.</h1>
            </div>
            <div className="faq-hero-side">
              <p className="faq-lead">
                Cum se servește, cu ce se potrivește, cât se păstrează. Și
                câteva lucruri despre comandă.
              </p>
            </div>
          </div>
        </header>

        <div className="faq-layout container-locus">
          <nav className="faq-toc" aria-label="Teme">
            <div className="eyebrow">Teme</div>
            <ol>
              {GROUPS.map((g, i) => (
                <li key={g.id}>
                  <a href={`#${g.id}`}>
                    <span className="faq-toc-n">{pad(i + 1)}</span>
                    {g.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="faq-groups">
            {GROUPS.map((g, i) => (
              <section key={g.id} id={g.id} className="faq-group" aria-labelledby={`${g.id}-t`}>
                <header className="faq-group-head">
                  <span className="faq-group-n">{pad(i + 1)}</span>
                  <h2 id={`${g.id}-t`} className="faq-group-title">
                    {g.title}
                  </h2>
                </header>
                <div className="faq-list">
                  {g.items.map((it) => (
                    <details key={it.q} className="faq-item">
                      <summary>
                        <span className="faq-q">{it.q}</span>
                        <span className="faq-toggle" aria-hidden="true" />
                      </summary>
                      <p className="faq-a">{rich(it.a)}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <section className="faq-cta">
              <Image
                src="/photos/frunze.jpeg"
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 900px"
                className="faq-cta-img"
              />
              <div className="faq-cta-text">
                <h2 className="faq-group-title">N-ai găsit răspunsul?</h2>
                <p>Răspundem în maxim 48h pe email.</p>
              </div>
              <Link href="/contact" className="btn">
                <span>scrie-ne</span>
              </Link>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
