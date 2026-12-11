-- Nouveau secteur « agriculture & saisonnier » (visas H-2A, EIMT agricole…).
alter table public.offers drop constraint if exists offers_sector_check;
alter table public.offers add constraint offers_sector_check check (
  sector in ('health', 'tech', 'construction', 'engineering', 'hospitality', 'transport', 'agriculture')
);

-- Médecins et professions de santé diplômées aux États-Unis : H-1B plutôt qu'EB-3 (suggestion,
-- seulement pour les brouillons importés). Même liste que US_HEALTH_H1B dans la fonction d'import.
update public.offers
set visa = 'us-h1b', updated_at = now()
where source_type = 'aggregated'
  and status = 'draft'
  and country = 'us'
  and sector = 'health'
  and visa = 'us-eb3'
  and (title_fr || ' ' || summary_fr) ~* 'physician|doctor|pediatric|paediatric|surgeon|psychiatr|hospitalist|internist|anesthesi|radiolog|cardiolog|oncolog|neurolog|dentist|pharmacist|physical therapist|occupational therapist';
