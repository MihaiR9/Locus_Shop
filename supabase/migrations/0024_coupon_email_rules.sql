-- 0024 — Reguli pe email pentru vouchere
-- once_per_email: un email folosește codul o singură dată (comenzile
--   anulate nu se numără, ca o plată picată să nu „ardă" codul).
-- subscribers_only: emailul din comandă trebuie să fie abonat activ la
--   newsletter (newsletter_subs, fără unsubscribed_at).
-- LOCUS10 e codul din emailul de bun venit → ambele reguli.

alter table public.coupons
  add column if not exists once_per_email boolean not null default false,
  add column if not exists subscribers_only boolean not null default false;

update public.coupons
  set once_per_email = true, subscribers_only = true
  where code = 'LOCUS10';
