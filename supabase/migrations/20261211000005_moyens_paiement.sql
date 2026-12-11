-- Moyens de paiement par pays (virement bancaire, Mobile Money, lien de paiement par carte…).
-- L'email « infos de paiement » choisit le moyen correspondant au pays de résidence du candidat,
-- sinon le moyen « par défaut ». Le tarif de la consultation reste dans payment_settings (amount, currency).

alter table public.consultations
  add column if not exists country text,
  add column if not exists lang text not null default 'fr';

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  active boolean not null default true,
  is_default boolean not null default false,
  kind text not null check (kind in ('bank_transfer', 'mobile_money', 'payment_link')),
  label text not null,
  -- Codes pays ISO (ex. {SN,CI}). Vide pour le moyen par défaut.
  countries text[] not null default '{}',
  -- Virement bancaire
  holder text,
  bank_name text,
  account_number text,
  swift text,
  -- Mobile Money
  network text,
  phone text,
  -- Lien de paiement (Stripe, PayPal…)
  payment_url text,
  -- Équivalent du tarif en monnaie locale (facultatif) : 1 unité du tarif = local_rate unités locales.
  local_currency text,
  local_rate numeric,
  instructions text,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Un seul moyen par défaut.
create unique index if not exists payment_methods_one_default on public.payment_methods ((true)) where is_default;

alter table public.payment_methods enable row level security;

drop policy if exists "team read payment methods" on public.payment_methods;
create policy "team read payment methods" on public.payment_methods
  for select to authenticated using (public.is_team_member());

drop policy if exists "admin write payment methods" on public.payment_methods;
create policy "admin write payment methods" on public.payment_methods
  for all to authenticated using (public.is_team_admin()) with check (public.is_team_admin());

-- Le tarif de la consultation est modifiable par un administrateur directement.
drop policy if exists "admin update payment_settings" on public.payment_settings;
create policy "admin update payment_settings" on public.payment_settings
  for update to authenticated using (public.is_team_admin()) with check (public.is_team_admin());

-- Reprise du réglage actuel (Mobile Money Afrique de l'Ouest) comme premier moyen de paiement.
insert into public.payment_methods (kind, label, countries, network, phone, holder, local_currency, local_rate, instructions)
select
  'mobile_money',
  coalesce(nullif(s.network, ''), 'Mobile Money') || ' — Afrique de l''Ouest',
  array['BJ', 'BF', 'CI', 'GW', 'ML', 'NE', 'SN', 'TG'],
  s.network,
  s.phone,
  nullif(s.recipient, ''),
  case when s.xof_rate is not null then 'XOF' end,
  s.xof_rate,
  nullif(s.instructions, '')
from public.payment_settings s
where s.id = 1
  and coalesce(s.phone, '') <> ''
  and not exists (select 1 from public.payment_methods);
