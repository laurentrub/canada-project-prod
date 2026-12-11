-- Bouton « Lancer l'import maintenant » de /admin/offres (administrateurs seulement).
-- Le secret d'appel reste dans le Vault : le navigateur ne le voit jamais.

create or replace function public.trigger_adzuna_import()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_id bigint;
begin
  if not public.is_team_admin() then
    raise exception 'Réservé aux administrateurs' using errcode = '42501';
  end if;
  select net.http_post(
    url := 'https://dlqeylnzokyuecebrwmb.supabase.co/functions/v1/import-adzuna',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-import-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'import_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  ) into request_id;
  return request_id;
end;
$$;

-- Résultat d'un import lancé à la main (null tant que la fonction n'a pas répondu).
create or replace function public.adzuna_import_result(request_id bigint)
returns table (status_code integer, content text, timed_out boolean, error_msg text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_team_admin() then
    raise exception 'Réservé aux administrateurs' using errcode = '42501';
  end if;
  return query
    select r.status_code, r.content, r.timed_out, r.error_msg
    from net._http_response r
    where r.id = request_id;
end;
$$;

revoke all on function public.trigger_adzuna_import() from public, anon;
revoke all on function public.adzuna_import_result(bigint) from public, anon;
grant execute on function public.trigger_adzuna_import() to authenticated;
grant execute on function public.adzuna_import_result(bigint) to authenticated;

-- Le cron quotidien attend aussi jusqu'à 2 minutes (l'import fait désormais plus de recherches).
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
    timeout_milliseconds := 120000
  );
  $cron$
);
