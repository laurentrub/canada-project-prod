// Import quotidien d'offres publiques depuis l'API Adzuna (https://developer.adzuna.com).
// Les offres arrivent en BROUILLON : un admin choisit le visa puis publie (page /admin).
//
// Secrets de la fonction (tableau de bord Supabase → Edge Functions → Secrets) : ADZUNA_APP_ID, ADZUNA_APP_KEY.
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.
// Appel : POST /functions/v1/import-adzuna avec l'en-tête x-import-secret, comparé au secret
// « import_secret » du Vault (créé aléatoirement par la migration, jamais écrit dans le code).
import { createClient } from "jsr:@supabase/supabase-js@2";

type Country = "ca" | "us" | "fr" | "be" | "ch" | "de";

// Mots-clés orientés « recrutement international » pour chaque pays.
const COUNTRIES: Record<Country, { currency: string; what: string }> = {
  ca: { currency: "CAD", what: "LMIA" },
  us: { currency: "USD", what: "visa sponsorship" },
  fr: { currency: "EUR", what: "visa" },
  be: { currency: "EUR", what: "visa sponsorship" },
  ch: { currency: "CHF", what: "relocation" },
  de: { currency: "EUR", what: "visa sponsorship" },
};

// Catégories Adzuna → secteurs du site.
const CATEGORIES: Record<string, string> = {
  "healthcare-nursing-jobs": "health",
  "it-jobs": "tech",
  "engineering-jobs": "engineering",
  "trade-construction-jobs": "construction",
  "hospitality-catering-jobs": "hospitality",
  "logistics-warehouse-jobs": "transport",
};

const RESULTS_PER_CALL = 20;
const MAX_AGE_DAYS = 30;
const ARCHIVE_AFTER_DAYS = 45;

type AdzunaJob = {
  id: string;
  title: string;
  description: string;
  redirect_url: string;
  created: string;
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

function toRow(job: AdzunaJob, country: Country, sector: string) {
  const title = stripHtml(job.title).slice(0, 200);
  const summary = stripHtml(job.description).slice(0, 1000);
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
    contract: job.contract_type === "contract" ? "fixed" : "permanent",
    salary_min: hasSalary ? Math.round(job.salary_min!) : null,
    salary_max: hasSalary ? Math.round(job.salary_max ?? job.salary_min!) : null,
    salary_currency: hasSalary ? COUNTRIES[country].currency : null,
    salary_period: hasSalary ? "year" : null,
    summary_fr: summary,
    summary_en: summary,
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

  const report: Record<string, number> = {};
  const errors: string[] = [];

  for (const country of Object.keys(COUNTRIES) as Country[]) {
    for (const [category, sector] of Object.entries(CATEGORIES)) {
      const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`);
      url.searchParams.set("app_id", appId);
      url.searchParams.set("app_key", appKey);
      url.searchParams.set("results_per_page", String(RESULTS_PER_CALL));
      url.searchParams.set("what", COUNTRIES[country].what);
      url.searchParams.set("category", category);
      url.searchParams.set("max_days_old", String(MAX_AGE_DAYS));
      url.searchParams.set("content-type", "application/json");

      try {
        const res = await fetch(url);
        if (!res.ok) {
          errors.push(`${country}/${category}: HTTP ${res.status}`);
          continue;
        }
        const { results = [] } = (await res.json()) as { results?: AdzunaJob[] };
        if (results.length === 0) continue;
        // ignoreDuplicates : une offre déjà importée (et peut-être modifiée par un admin) n'est jamais écrasée.
        // .select() renvoie seulement les lignes réellement insérées (les doublons sont ignorés).
        const { data, error } = await supabase
          .from("offers")
          .upsert(results.map((j) => toRow(j, country, sector)), {
            onConflict: "external_id",
            ignoreDuplicates: true,
          })
          .select("id");
        if (error) errors.push(`${country}/${category}: ${error.message}`);
        else report[`${country}/${sector}`] = data?.length ?? 0;
      } catch (e) {
        errors.push(`${country}/${category}: ${(e as Error).message}`);
      }
    }
  }

  // Archive les offres importées trop anciennes.
  const cutoff = new Date(Date.now() - ARCHIVE_AFTER_DAYS * 86_400_000).toISOString().slice(0, 10);
  const { count: archived } = await supabase
    .from("offers")
    .update({ status: "archived" }, { count: "exact" })
    .eq("source_type", "aggregated")
    .neq("status", "archived")
    .lt("posted_at", cutoff);

  return Response.json({ imported: report, archived: archived ?? 0, errors });
});
