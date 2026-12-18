import "server-only";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

/* Cupoanele se citesc cu cheia de server: RLS lasă tabelul `coupons` doar
   adminilor, ca nimeni să nu poată lista codurile din browser. Cu sesiunea
   clientului, orice cod ieșea „invalid". Aici citim doar codul introdus. */

export type CouponValidation =
  | {
      ok: true;
      couponId: string;
      code: string;
      discountCents: number;
    }
  | { ok: false; error: string };

export async function validateCoupon(
  codeRaw: string,
  subtotalCents: number,
): Promise<CouponValidation> {
  const code = codeRaw.trim().toUpperCase();
  if (!code) return { ok: false, error: "Introdu un cod." };

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (error) return { ok: false, error: "Cod invalid." };
  if (!data) return { ok: false, error: "Cod invalid." };
  if (!data.active) return { ok: false, error: "Cuponul nu este activ." };

  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return { ok: false, error: "Cuponul a expirat." };
  }

  if (data.max_uses !== null && data.used_count >= data.max_uses) {
    return { ok: false, error: "Cuponul a fost epuizat." };
  }

  if (subtotalCents < data.min_amount_cents) {
    const min = (data.min_amount_cents / 100).toFixed(2).replace(".", ",");
    return {
      ok: false,
      error: `Coșul minim pentru acest cod este ${min} lei.`,
    };
  }

  let discountCents = 0;
  if (data.percent_off !== null) {
    discountCents = Math.floor((subtotalCents * data.percent_off) / 100);
  } else if (data.fixed_off_cents !== null) {
    discountCents = Math.min(data.fixed_off_cents, subtotalCents);
  }

  return {
    ok: true,
    couponId: data.id,
    code: data.code,
    discountCents,
  };
}

export async function incrementCouponUse(couponId: string): Promise<void> {
  const supabase = getSupabaseAdminClient();
  const { data } = await supabase
    .from("coupons")
    .select("used_count")
    .eq("id", couponId)
    .maybeSingle();
  if (!data) return;

  await supabase
    .from("coupons")
    .update({ used_count: data.used_count + 1 })
    .eq("id", couponId);
}

/**
 * Regulile legate de email (vezi migrarea 0024), verificate la plasarea
 * comenzii, când știm emailul. În coș nu-l știm încă, deci acolo codul
 * pare valid și abia aici poate fi refuzat.
 */
export async function checkCouponEmailRules(
  coupon: { code: string; once_per_email: boolean; subscribers_only: boolean },
  emailRaw: string,
  idempotencyKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!coupon.once_per_email && !coupon.subscribers_only) return { ok: true };

  const email = emailRaw.trim().toLowerCase();
  if (!email) {
    return { ok: false, error: `Completează emailul ca să folosești voucherul ${coupon.code}.` };
  }
  // ilike = potrivire fără majuscule; `_` și `%` din adresă rămân literale.
  const pattern = email.replace(/[\\%_]/g, (c) => `\\${c}`);
  const supabase = getSupabaseAdminClient();

  if (coupon.subscribers_only) {
    const { data } = await supabase
      .from("newsletter_subs")
      .select("id")
      .ilike("email", pattern)
      .is("unsubscribed_at", null)
      .limit(1);
    if (!data?.length) {
      return {
        ok: false,
        error: `Voucherul ${coupon.code} e valabil doar pentru adresa de email cu care te-ai abonat la newsletter.`,
      };
    }
  }

  if (coupon.once_per_email) {
    // Comenzile anulate nu se numără; nici reîncercarea aceleiași comenzi
    // (aceeași cheie de idempotență), care altfel s-ar găsi pe ea însăși.
    const { data } = await supabase
      .from("orders")
      .select("id, idempotency_key")
      .eq("coupon_code", coupon.code)
      .ilike("guest_email", pattern)
      .neq("status", "cancelled");
    const used = (data ?? []).some((o) => o.idempotency_key !== idempotencyKey);
    if (used) {
      return {
        ok: false,
        error: `Voucherul ${coupon.code} a fost deja folosit pentru adresa ${email}.`,
      };
    }
  }

  return { ok: true };
}
