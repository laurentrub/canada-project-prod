import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { OfferCard } from "@/components/offer-card";
import { PageHero } from "@/components/page-hero";
import { COUNTRIES, COUNTRY_BY_CODE, type CountryCode } from "@/data/countries";
import { SECTORS, type Sector, type WorkLanguage } from "@/data/offers";
import { fetchPublishedOffers } from "@/lib/offers-repo";
import { VISAS } from "@/data/visas";
import { getT, langFromParam, useLang, useT } from "@/lib/i18n";

type OffersSearch = {
  q?: string;
  pays?: CountryCode;
  secteur?: Sector;
  langue?: WorkLanguage;
  parrainage?: boolean;
};

const WORK_LANGUAGES: WorkLanguage[] = ["fr", "en", "de"];

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

export const Route = createFileRoute("/{-$lang}/offres/")({
  validateSearch: (search: Record<string, unknown>): OffersSearch => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q : undefined,
    pays: pick(
      search.pays,
      COUNTRIES.map((c) => c.code),
    ),
    secteur: pick(search.secteur, SECTORS),
    langue: pick(search.langue, WORK_LANGUAGES),
    parrainage: search.parrainage === true || search.parrainage === "true" ? true : undefined,
  }),
  loader: async () => ({ offers: await fetchPublishedOffers() }),
  head: ({ params }) => {
    const t = getT(langFromParam(params.lang));
    return {
      meta: [
        { title: t.offersPage.metaTitle },
        { name: "description", content: t.offersPage.metaDescription },
        { property: "og:title", content: t.offersPage.metaTitle },
        { property: "og:description", content: t.offersPage.metaDescription },
      ],
    };
  },
  component: OffersPage,
});

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function OffersPage() {
  const lang = useLang();
  const t = useT();
  const search = Route.useSearch();
  const { offers } = Route.useLoaderData();
  const navigate = useNavigate({ from: Route.fullPath });
  const [query, setQuery] = useState(search.q ?? "");

  // Garde le champ aligné sur l'URL (bouton Réinitialiser, navigation arrière…).
  useEffect(() => {
    setQuery((current) =>
      current.trim() === (search.q ?? "").trim() ? current : (search.q ?? ""),
    );
  }, [search.q]);

  const setFilter = (patch: Partial<OffersSearch>) =>
    navigate({
      search: (prev: OffersSearch) => ({ ...prev, ...patch }),
      replace: true,
      resetScroll: false,
    });

  const results = useMemo(() => {
    const q = search.q ? normalize(search.q) : "";
    return offers.filter((o) => {
      if (search.pays && o.country !== search.pays) return false;
      if (search.secteur && o.sector !== search.secteur) return false;
      if (search.langue && !o.languages.some((l) => l.lang === search.langue)) return false;
      if (search.parrainage && !o.sponsorship) return false;
      if (q) {
        // On cherche dans les deux langues pour qu'une recherche « nurse » trouve aussi les offres en français.
        const haystack = normalize(
          [
            o.title.fr,
            o.title.en,
            o.city,
            o.summary.fr,
            o.summary.en,
            COUNTRY_BY_CODE[o.country].name.fr,
            COUNTRY_BY_CODE[o.country].name.en,
            VISAS[o.visa].name[lang],
          ].join(" "),
        );
        if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
      }
      return true;
    });
  }, [search, lang, offers]);

  const hasFilters = Boolean(
    search.q || search.pays || search.secteur || search.langue || search.parrainage,
  );
  const selectClass = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm";

  return (
    <div>
      <PageHero
        eyebrow={t.offersPage.eyebrow}
        title={t.offersPage.title}
        subtitle={t.offersPage.subtitle}
      />

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="h-4 w-4 text-primary" /> {t.offersPage.filters}
          </p>
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setFilter({ q: e.target.value.trim() ? e.target.value : undefined });
                }}
                placeholder={t.offersPage.searchPlaceholder}
                aria-label={t.offersPage.searchPlaceholder}
                className={`${selectClass} pl-9`}
              />
            </label>
            <select
              value={search.pays ?? ""}
              onChange={(e) =>
                setFilter({ pays: (e.target.value || undefined) as CountryCode | undefined })
              }
              aria-label={t.offersPage.allCountries}
              className={selectClass}
            >
              <option value="">{t.offersPage.allCountries}</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name[lang]}
                </option>
              ))}
            </select>
            <select
              value={search.secteur ?? ""}
              onChange={(e) =>
                setFilter({ secteur: (e.target.value || undefined) as Sector | undefined })
              }
              aria-label={t.offersPage.allSectors}
              className={selectClass}
            >
              <option value="">{t.offersPage.allSectors}</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {t.labels.sectors[s]}
                </option>
              ))}
            </select>
            <select
              value={search.langue ?? ""}
              onChange={(e) =>
                setFilter({ langue: (e.target.value || undefined) as WorkLanguage | undefined })
              }
              aria-label={t.offersPage.allLanguages}
              className={selectClass}
            >
              <option value="">{t.offersPage.allLanguages}</option>
              {WORK_LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {t.labels.languages[l]}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(search.parrainage)}
                onChange={(e) => setFilter({ parrainage: e.target.checked || undefined })}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              {t.offersPage.sponsorshipOnly}
            </label>
            <div className="flex items-center gap-4 text-sm">
              <span className="font-semibold">{t.offersPage.results(results.length)}</span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => navigate({ search: {}, replace: true, resetScroll: false })}
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  {t.offersPage.reset}
                </button>
              )}
            </div>
          </div>
        </div>

        {results.some((o) => o.demo) && (
          <div className="mt-6">
            <DemoBanner />
          </div>
        )}

        {results.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">{t.offersPage.empty}</p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((o) => (
              <OfferCard key={o.id} offer={o} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
