-- Import Adzuna planifié tous les jours à 05:00 UTC (offres en brouillon, à valider dans /admin/offres).
-- Le secret partagé entre le cron et la fonction est généré ici, aléatoirement, dans le Vault :
-- aucune valeur n'est écrite dans le dépôt.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'import_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'import_secret');
  end if;
end $$;

-- Vérification du secret par la fonction Edge (rôle service uniquement).
create or replace function public.check_import_secret(candidate text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'import_secret' and decrypted_secret = candidate
  );
$$;

revoke all on function public.check_import_secret(text) from public, anon, authenticated;
grant execute on function public.check_import_secret(text) to service_role;

select cron.unschedule('import-adzuna-daily')
where exists (select 1 from cron.job where jobname = 'import-adzuna-daily');

select cron.schedule(
  'import-adzuna-daily',
  '0 5 * * *',
  $cron$
  select net.http_post(
    url := 'https://dlqeylnzokyuecebrwmb.supabase.co/functions/v1/import-adzuna',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-import-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'import_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $cron$
);
