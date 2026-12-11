// Import quotidien d'offres publiques depuis l'API Adzuna (https://developer.adzuna.com).
// Les offres arrivent en BROUILLON avec un visa suggéré : un admin vérifie puis publie (page /admin/offres).
//
// Secrets de la fonction (tableau de bord Supabase → Edge Functions → Secrets) : ADZUNA_APP_ID, ADZUNA_APP_KEY.
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.
// Appel : POST /functions/v1/import-adzuna avec l'en-tête x-import-secret, comparé au secret
// « import_secret » du Vault (créé aléatoirement par la migration, jamais écrit dans le code).
import { createClient } from "jsr:@supabase/supabase-js@2";

type Country = "ca" | "us" | "fr" | "be" | "ch" | "de";
type Sector =
  | "health"
  | "tech"
  | "engineering"
  | "construction"
  | "hospitality"
  | "transport"
  | "agriculture";

// Expressions exactes (what_phrase) cherchées dans chaque pays : une offre doit parler
// explicitement de visa, de permis de travail ou de relocalisation.
const COUNTRIES: Record<Country, { currency: string; phrases: string[] }> = {
  ca: {
    currency: "CAD",
    phrases: ["LMIA", "visa sponsorship", "work permit", "temporary foreign worker"],
  },
  us: { currency: "USD", phrases: ["visa sponsorship", "H1B", "H-2B", "H-2A"] },
  fr: { currency: "EUR", phrases: ["visa sponsorship", "relocation package", "permis de travail"] },
  be: { currency: "EUR", phrases: ["visa sponsorship", "relocation package"] },
  ch: { currency: "CHF", phrases: ["visa sponsorship", "relocation package", "work permit"] },
  de: { currency: "EUR", phrases: ["visa sponsorship", "relocation package", "Blue Card"] },
};

// Catégories Adzuna → secteurs du site. Les autres catégories sont ignorées.
const CATEGORIES: Record<string, Sector> = {
  "healthcare-nursing-jobs": "health",
  "it-jobs": "tech",
  "engineering-jobs": "engineering",
  "trade-construction-jobs": "construction",
  "hospitality-catering-jobs": "hospitality",
  "logistics-warehouse-jobs": "transport",
};

// Adzuna n'a pas de catégorie agricole commune à tous les pays : on la déduit du texte.
const AGRICULTURE =
  /\b(farm|agricult|harvest|greenhouse|orchard|ranch|dairy|vineyard|nursery worker|crops?\b|livestock|vendange|maraîch|ouvrier agricole|landwirtschaft|erntehelfer)/i;
const SEASONAL = /seasonal|saisonnier|h-?2a|h-?2b|saisonarbeit/i;

function sectorOf(tag: string | undefined, text: string): Sector | undefined {
  // H-2A = visa agricole : toujours « agriculture ». Sinon la catégorie Adzuna prime ;
  // le texte ne sert que pour les offres hors des catégories connues.
  if (/h-?2a/i.test(text) || /agri|farm/.test(tag ?? "")) return "agriculture";
  return CATEGORIES[tag ?? ""] ?? (AGRICULTURE.test(text) ? "agriculture" : undefined);
}

// Même logique que la migration 20261211000002 (nettoyage des offres déjà importées) : à garder synchronisées.
const POSITIVE =
  /visa sponsor|sponsor(ship|ed)? (a |your )?visa|work visa|visa (support|assistance)|visa de travail|visum|sponsorship|lmia|eimt|h-?1b|h-?2a|h-?2b|temporary foreign worker|relocat|work permit|permis de travail|blue card|carte bleue|blaue karte|parrainage|arbeitserlaubnis/i;
const NEGATIVE =
  /no (visa )?sponsorship|(not|unable to|cannot|can not|will not|won't|does not|do not|never) (be able to )?(offer |provide |require )?(visa |immigration )?sponsor|without (the need for |requiring )?(visa |immigration )?sponsorship|not eligible for (visa )?sponsorship|sponsorship (is )?not (available|offered|provided)|now or in the future|authori[sz]ed to work in the (us|u\.s\.|united states) without|no relocation/i;
const SPONSOR = /sponsor|lmia|eimt|h-?1b|h-?2a|h-?2b|temporary foreign worker|parrainage/i;
// Métiers de santé éligibles au H-1B (diplôme universitaire) ; les autres (infirmiers…) → EB-3.
const US_HEALTH_H1B = /physician|doctor|pediatric|paediatric|surgeon|psychiatr|hospitalist|internist|anesthesi|radiolog|cardiolog|oncolog|neurolog|dentist|pharmacist|physical therapist|occupational therapist/i;

function suggestVisa(country: Country, sector: Sector, text: string): string {
  const skilled = sector === "tech" || sector === "engineering";
  switch (country) {
    case "ca":
      return /francophone/i.test(text) ? "ca-francophone" : "ca-lmia";
    case "fr":
      return skilled ? "fr-talent" : "fr-salarie";
    case "be":
      return skilled ? "eu-bluecard" : "be-single";
    case "ch":
      return "ch-permit";
    case "de":
      return skilled || /blue card|blaue karte/i.test(text) ? "eu-bluecard" : "de-skilled";
    case "us":
      if (/h-?2b/i.test(text)) return "us-h2b";
      if (/h-?2a/i.test(text) || sector === "agriculture") return "us-h2a";
      if (/h-?1b/i.test(text)) return "us-h1b";
      if (sector === "health" && US_HEALTH_H1B.test(text)) return "us-h1b";
      if (/\btn (visa|status)/i.test(text)) return "us-tn";
      if (/eb-?3|green card/i.test(text) || sector === "health") return "us-eb3";
      return "us-h1b";
  }
}

const RESULTS_PER_PAGE = 50;
const PAGES = 2;
const MAX_AGE_DAYS = 30;
const ARCHIVE_AFTER_DAYS = 45;

type AdzunaJob = {
  id: string;
  title: string;
  description: string;
  redirect_url: string;
  created: string;
  category?: { tag?: string };
  company?: { display_name?: string };
  location?: { display_name?: string };
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted?: string;
  contract_type?: string;
};

const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

function toRow(job: AdzunaJob, country: Country, sector: Sector) {
  const title = stripHtml(job.title).slice(0, 200);
  const summary = stripHtml(job.description).slice(0, 1000);
  const text = `${title} ${summary}`;
  const employer = job.company?.display_name?.trim() || "—";
  // Les salaires « prédits » par Adzuna sont des estimations : on ne les affiche pas.
  const hasSalary = job.salary_is_predicted !== "1" && typeof job.salary_min === "number";
  return {
    id: `adzuna-${country}-${job.id}`,
    external_id: `adzuna-${country}-${job.id}`,
    status: "draft",
    employer_name_fr: employer,
    employer_name_en: employer,
    title_fr: title,
    title_en: title,
    country,
    city: job.location?.display_name?.slice(0, 120) || "—",
    sector,
    contract: SEASONAL.test(text) ? "seasonal" : job.contract_type === "contract" ? "fixed" : "permanent",
    salary_min: hasSalary ? Math.round(job.salary_min!) : null,
    salary_max: hasSalary ? Math.round(job.salary_max ?? job.salary_min!) : null,
    salary_currency: hasSalary ? COUNTRIES[country].currency : null,
    salary_period: hasSalary ? "year" : null,
    summary_fr: summary,
    summary_en: summary,
    visa: suggestVisa(country, sector, text),
    sponsorship: SPONSOR.test(text),
    posted_at: job.created.slice(0, 10),
    source_type: "aggregated",
    source_name: "Adzuna",
    source_url: job.redirect_url,
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  const provided = req.headers.get("x-import-secret") ?? "";
  const { data: ok } = await supabase.rpc("check_import_secret", { candidate: provided });
  if (!provided || ok !== true) return new Response("Unauthorized", { status: 401 });

  const appId = Deno.env.get("ADZUNA_APP_ID");
  const appKey = Deno.env.get("ADZUNA_APP_KEY");
  if (!appId || !appKey) return new Response("Missing Adzuna credentials", { status: 500 });

  const imported: Record<string, number> = {};
  const errors: string[] = [];
  let rejected = 0;

  for (const country of Object.keys(COUNTRIES) as Country[]) {
    const rows = new Map<string, ReturnType<typeof toRow>>();
    for (const phrase of COUNTRIES[country].phrases) {
      for (let page = 1; page <= PAGES; page++) {
        const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/${page}`);
        url.searchParams.set("app_id", appId);
        url.searchParams.set("app_key", appKey);
        url.searchParams.set("results_per_page", String(RESULTS_PER_PAGE));
        url.searchParams.set("what_phrase", phrase);
        url.searchParams.set("max_days_old", String(MAX_AGE_DAYS));
        url.searchParams.set("content-type", "application/json");
        try {
          const res = await fetch(url);
          if (!res.ok) {
            errors.push(`${country}/"${phrase}" p${page}: HTTP ${res.status}`);
            break;
          }
          const { results = [] } = (await res.json()) as { results?: AdzunaJob[] };
          for (const job of results) {
            const text = `${stripHtml(job.title)} ${stripHtml(job.description)}`;
            const sector = sectorOf(job.category?.tag, text);
            if (!sector || !POSITIVE.test(text) || NEGATIVE.test(text)) {
              rejected++;
              continue;
            }
            const row = toRow(job, country, sector);
            rows.set(row.external_id, row);
          }
          if (results.length < RESULTS_PER_PAGE) break;
        } catch (e) {
          errors.push(`${country}/"${phrase}" p${page}: ${(e as Error).message}`);
          break;
        }
      }
    }
    if (rows.size === 0) {
      imported[country] = 0;
      continue;
    }
    // ignoreDuplicates : une offre déjà importée (et peut-être modifiée par un admin) n'est jamais écrasée.
    // .select() renvoie seulement les lignes réellement insérées.
    const { data, error } = await supabase
      .from("offers")
      .upsert([...rows.values()], { onConflict: "external_id", ignoreDuplicates: true })
      .select("id");
    if (error) errors.push(`${country}: ${error.message}`);
    else imported[country] = data?.length ?? 0;
  }

  // Archive les offres importées trop anciennes.
  const cutoff = new Date(Date.now() - ARCHIVE_AFTER_DAYS * 86_400_000).toISOString().slice(0, 10);
  const { count: archived } = await supabase
    .from("offers")
    .update({ status: "archived" }, { count: "exact" })
    .eq("source_type", "aggregated")
    .neq("status", "archived")
    .lt("posted_at", cutoff);

  return Response.json({ imported, rejected, archived: archived ?? 0, errors });
});
