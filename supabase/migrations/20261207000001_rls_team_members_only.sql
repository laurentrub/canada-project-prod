-- Sécurité : l'accès aux données internes est réservé aux membres de l'équipe (team_members).
--
-- Avant : toute personne connectée (auth.role() = 'authenticated') pouvait lire et modifier
-- evaluations, contact_submissions et consultations, lire la liste de l'équipe et
-- modifier payment_settings. Sans danger tant que seuls les membres de l'équipe avaient un compte,
-- mais inacceptable dès que des candidats peuvent créer un compte.
--
-- Après : seuls les membres de team_members (admin ou member) y accèdent. Les écritures sur
-- payment_settings passent uniquement par la route serveur /api/save-payment-settings (service_role).

-- security definer : lit team_members sans déclencher ses propres politiques (pas de récursion).
create or replace function public.is_team_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.team_members where user_id = auth.uid());
$$;

create or replace function public.is_team_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.team_members where user_id = auth.uid() and role = 'admin');
$$;

-- Données des formulaires : lecture et mise à jour du statut par l'équipe uniquement.
drop policy if exists "authenticated full access" on public.evaluations;
create policy "team full access" on public.evaluations
  for all using (public.is_team_member()) with check (public.is_team_member());

drop policy if exists "authenticated full access" on public.contact_submissions;
create policy "team full access" on public.contact_submissions
  for all using (public.is_team_member()) with check (public.is_team_member());

drop policy if exists "authenticated full access" on public.consultations;
create policy "team full access" on public.consultations
  for all using (public.is_team_member()) with check (public.is_team_member());

-- Coordonnées de paiement : lecture par l'équipe, écriture uniquement via le serveur.
drop policy if exists "admin read payment_settings" on public.payment_settings;
drop policy if exists "admin write payment_settings" on public.payment_settings;
create policy "team read payment_settings" on public.payment_settings
  for select using (public.is_team_member());

-- Liste de l'équipe : visible par l'équipe seulement (la lecture de sa propre ligne reste permise).
drop policy if exists "authenticated read" on public.team_members;
create policy "team read" on public.team_members
  for select using (public.is_team_member());
