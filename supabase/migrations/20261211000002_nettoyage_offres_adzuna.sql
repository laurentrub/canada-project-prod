-- Nettoyage des offres Adzuna importées avant le durcissement du filtre (11/12/2026).
-- Mêmes expressions que POSITIVE / NEGATIVE dans supabase/functions/import-adzuna/index.ts.
-- Seuls les BROUILLONS importés sont touchés ; rien n'est supprimé (archivage).

-- 1. Archive les brouillons qui ne parlent pas explicitement de visa/permis/relocalisation,
--    ou qui excluent le parrainage.
update public.offers
set status = 'archived', updated_at = now()
where source_type = 'aggregated'
  and status = 'draft'
  and (
    (title_fr || ' ' || summary_fr) !~* 'visa sponsor|sponsor(ship|ed)? (a |your )?visa|work visa|visa (support|assistance)|visa de travail|visum|sponsorship|lmia|eimt|h-?1b|h-?2b|relocat|work permit|permis de travail|blue card|carte bleue|blaue karte|parrainage|arbeitserlaubnis'
    or (title_fr || ' ' || summary_fr) ~* 'no (visa )?sponsorship|(not|unable to|cannot|can not|will not|won''t|does not|do not|never) (be able to )?(offer |provide |require )?(visa |immigration )?sponsor|without (the need for |requiring )?(visa |immigration )?sponsorship|not eligible for (visa )?sponsorship|sponsorship (is )?not (available|offered|provided)|now or in the future|authori[sz]ed to work in the (us|u\.s\.|united states) without|no relocation'
  );

-- 2. Pré-remplit le visa suggéré et le parrainage pour les brouillons restants (même logique que suggestVisa()).
update public.offers o
set
  visa = case o.country
    when 'ca' then case when t.txt ~* 'francophone' then 'ca-francophone' else 'ca-lmia' end
    when 'fr' then case when o.sector in ('tech', 'engineering') then 'fr-talent' else 'fr-salarie' end
    when 'be' then case when o.sector in ('tech', 'engineering') then 'eu-bluecard' else 'be-single' end
    when 'ch' then 'ch-permit'
    when 'de' then case when o.sector in ('tech', 'engineering') or t.txt ~* 'blue card|blaue karte' then 'eu-bluecard' else 'de-skilled' end
    when 'us' then case
      when t.txt ~* 'h-?2b' then 'us-h2b'
      when t.txt ~* 'h-?1b' then 'us-h1b'
      when t.txt ~* '(^|[^a-z])tn (visa|status)' then 'us-tn'
      when t.txt ~* 'eb-?3|green card' or o.sector = 'health' then 'us-eb3'
      else 'us-h1b'
    end
  end,
  sponsorship = o.sponsorship or t.txt ~* 'sponsor|lmia|eimt|h-?1b|h-?2b|parrainage',
  updated_at = now()
from (select id, title_fr || ' ' || summary_fr as txt from public.offers) t
where t.id = o.id
  and o.source_type = 'aggregated'
  and o.status = 'draft'
  and o.visa is null;
