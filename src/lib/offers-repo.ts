import { OFFERS, type Offer } from "@/data/offers";
import type { VisaId } from "@/data/visas";
import { getSupabase } from "@/lib/supabase";

type OfferRow = {
  id: string;
  demo: boolean;
  employer_name_fr: string;
  employer_name_en: string;
  employer_verified: boolean;
  title_fr: string;
  title_en: string;
  country: Offer["country"];
  city: string;
  sector: Offer["sector"];
  contract: Offer["contract"];
  salary_min: number | string | null;
  salary_max: number | string | null;
  salary_currency: NonNullable<Offer["salary"]>["currency"] | null;
  salary_period: NonNullable<Offer["salary"]>["period"] | null;
  visa: VisaId;
  sponsorship: boolean;
  relocation: boolean;
  housing: boolean;
  experience_years: number;
  languages: Offer["languages"];
  summary_fr: string;
  summary_en: string;
  requirements_fr: string[];
  requirements_en: string[];
  posted_at: string;
  source_type: "partner" | "aggregated";
  source_name: string | null;
  source_url: string | null;
};

export function rowToOffer(r: OfferRow): Offer {
  return {
    id: r.id,
    demo: r.demo,
    title: { fr: r.title_fr, en: r.title_en },
    employer: {
      name: { fr: r.employer_name_fr, en: r.employer_name_en },
      verified: r.employer_verified,
    },
    country: r.country,
    city: r.city,
    sector: r.sector,
    contract: r.contract,
    salary:
      r.salary_min != null && r.salary_currency && r.salary_period
        ? {
            min: Number(r.salary_min),
            max: Number(r.salary_max ?? r.salary_min),
            currency: r.salary_currency,
            period: r.salary_period,
          }
        : null,
    visa: r.visa,
    sponsorship: r.sponsorship,
    relocation: r.relocation,
    housing: r.housing,
    experienceYears: r.experience_years,
    languages: r.languages ?? [],
    summary: { fr: r.summary_fr, en: r.summary_en },
    requirements: { fr: r.requirements_fr ?? [], en: r.requirements_en ?? [] },
    postedAt: r.posted_at,
    source:
      r.source_type === "aggregated" && r.source_url
        ? { type: "aggregated", name: r.source_name ?? "", url: r.source_url }
        : { type: "partner" },
  };
}

const FALLBACK = [...OFFERS].sort((a, b) => b.postedAt.localeCompare(a.postedAt));

// Petit cache navigateur : évite de recharger la liste à chaque clic.
let cache: { at: number; data: Promise<Offer[]> } | undefined;
const TTL_MS = 60_000;

async function load(): Promise<Offer[]> {
  try {
    return await query();
  } catch (e) {
    console.error("[offers] Supabase injoignable, offres locales utilisées :", e);
    return FALLBACK;
  }
}

async function query(): Promise<Offer[]> {
  const { data, error } = await getSupabase()
    .from("offers")
    .select("*")
    .eq("status", "published")
    .order("posted_at", { ascending: false })
    // Ne jamais bloquer l'affichage d'une page plus de 3 s à cause de la base.
    .abortSignal(AbortSignal.timeout(3000));
  if (error) {
    // Base injoignable (projet en pause, réseau…) : on garde le site en ligne avec les offres locales.
    console.error(
      "[offers] lecture Supabase impossible, offres locales utilisées :",
      error.message,
    );
    return FALLBACK;
  }
  return (data as OfferRow[]).map(rowToOffer);
}

/** Offres publiées, de la plus récente à la plus ancienne. */
export function fetchPublishedOffers(): Promise<Offer[]> {
  if (typeof window === "undefined") return load();
  if (!cache || Date.now() - cache.at > TTL_MS) {
    cache = { at: Date.now(), data: load().catch(() => FALLBACK) };
  }
  return cache.data;
}

export async function fetchOffer(id: string): Promise<Offer | undefined> {
  const offers = await fetchPublishedOffers();
  return offers.find((o) => o.id === id);
}
