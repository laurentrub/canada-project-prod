-- Offres d'emploi, comptes candidats, candidatures et CV.
--
-- S'appuie sur l'existant : l'équipe est définie par team_members (fonction is_team_member(),
-- migration 20261207000001). Les tables évaluations / contacts / consultations ne changent pas.
-- Les tables héritées profiles et user_roles ne sont pas utilisées ni modifiées.

-- ───────────────────────────── Employeurs partenaires
create table public.employers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text,
  country text,
  contact_email text,
  verified boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.employers enable row level security;

create policy "team manages employers" on public.employers
  for all using (public.is_team_member()) with check (public.is_team_member());

-- ───────────────────────────── Offres
create table public.offers (
  id text primary key,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  demo boolean not null default false,
  employer_id uuid references public.employers (id) on delete set null,
  employer_name_fr text not null,
  employer_name_en text not null,
  employer_verified boolean not null default false,
  title_fr text not null,
  title_en text not null,
  country text not null check (country in ('ca', 'fr', 'be', 'ch', 'de', 'us')),
  city text not null,
  sector text not null check (sector in ('health', 'tech', 'construction', 'engineering', 'hospitality', 'transport')),
  contract text not null check (contract in ('permanent', 'fixed', 'seasonal')),
  salary_min numeric,
  salary_max numeric,
  salary_currency text check (salary_currency in ('CAD', 'EUR', 'CHF', 'USD')),
  salary_period text check (salary_period in ('year', 'month', 'hour')),
  -- Visa : obligatoire pour publier (contrainte plus bas), facultatif pour un brouillon importé.
  visa text,
  sponsorship boolean not null default false,
  relocation boolean not null default false,
  housing boolean not null default false,
  experience_years integer not null default 0,
  languages jsonb not null default '[]'::jsonb,
  summary_fr text not null default '',
  summary_en text not null default '',
  requirements_fr text[] not null default '{}',
  requirements_en text[] not null default '{}',
  posted_at date not null default current_date,
  expires_at date,
  source_type text not null default 'partner' check (source_type in ('partner', 'aggregated')),
  source_name text,
  source_url text,
  -- Identifiant chez la source (ex. Adzuna) pour ne pas importer deux fois la même offre.
  external_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_needs_visa check (status <> 'published' or visa is not null),
  constraint aggregated_needs_url check (source_type <> 'aggregated' or source_url is not null)
);
alter table public.offers enable row level security;

create index offers_published_idx on public.offers (status, posted_at desc);
create index offers_country_idx on public.offers (country);

create policy "anyone reads published offers" on public.offers
  for select using (status = 'published' or public.is_team_member());
create policy "team manages offers" on public.offers
  for all using (public.is_team_member()) with check (public.is_team_member());

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger offers_touch before update on public.offers
  for each row execute function public.touch_updated_at();

-- ───────────────────────────── Profils candidats (1 par compte candidat)
create table public.candidate_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  first_name text not null default '',
  last_name text not null default '',
  -- Profil international (schéma zod candidateProfileSchema côté app).
  profile jsonb not null default '{}'::jsonb,
  lang text not null default 'fr' check (lang in ('fr', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.candidate_profiles enable row level security;

create trigger candidate_profiles_touch before update on public.candidate_profiles
  for each row execute function public.touch_updated_at();

create policy "candidate reads own profile" on public.candidate_profiles
  for select using (user_id = auth.uid() or public.is_team_member());
create policy "candidate creates own profile" on public.candidate_profiles
  for insert with check (user_id = auth.uid());
create policy "candidate updates own profile" on public.candidate_profiles
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Crée le profil à l'inscription d'un candidat (et seulement d'un candidat : les comptes de l'équipe,
-- créés par /api/create-member, n'ont pas account_type = 'candidate').
-- Ne bloque jamais la création du compte : en cas d'erreur, l'app crée le profil plus tard.
create or replace function public.handle_new_candidate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'account_type', '') = 'candidate' then
    begin
      insert into public.candidate_profiles (user_id, email, first_name, last_name, lang)
      values (
        new.id,
        coalesce(new.email, ''),
        left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 100),
        left(coalesce(new.raw_user_meta_data ->> 'last_name', ''), 100),
        case when new.raw_user_meta_data ->> 'lang' = 'en' then 'en' else 'fr' end
      )
      on conflict (user_id) do nothing;
    exception when others then
      raise warning 'handle_new_candidate: %', sqlerrm;
    end;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created_candidate after insert on auth.users
  for each row execute function public.handle_new_candidate();

-- ───────────────────────────── Candidatures
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  offer_id text not null references public.offers (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null default '' check (char_length(message) <= 5000),
  cv_path text,
  status text not null default 'submitted'
    check (status in ('submitted', 'reviewing', 'forwarded', 'rejected', 'hired', 'withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (offer_id, user_id)
);
alter table public.applications enable row level security;

create trigger applications_touch before update on public.applications
  for each row execute function public.touch_updated_at();

create policy "candidate sees own applications" on public.applications
  for select using (user_id = auth.uid() or public.is_team_member());
-- Un candidat ne peut postuler qu'à une offre partenaire publiée, et pour lui-même.
create policy "candidate applies" on public.applications
  for insert with check (
    user_id = auth.uid()
    and status = 'submitted'
    and exists (
      select 1 from public.offers o
       where o.id = offer_id and o.status = 'published' and o.source_type = 'partner'
    )
  );
create policy "team follows applications" on public.applications
  for update using (public.is_team_member()) with check (public.is_team_member());

-- Le candidat peut seulement retirer sa candidature (pas changer son statut autrement).
create or replace function public.withdraw_application(application_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.applications
     set status = 'withdrawn'
   where id = application_id and user_id = auth.uid() and status in ('submitted', 'reviewing');
$$;

-- ───────────────────────────── Stockage des CV (bucket privé, un dossier par utilisateur)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cvs',
  'cvs',
  false,
  5242880,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

create policy "candidate uploads own cv" on storage.objects
  for insert with check (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "candidate or team reads cv" on storage.objects
  for select using (
    bucket_id = 'cvs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_team_member())
  );
create policy "candidate deletes own cv" on storage.objects
  for delete using (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text);
