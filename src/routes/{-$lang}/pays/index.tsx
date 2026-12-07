import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { COUNTRIES, type Region } from "@/data/countries";
import { fetchPublishedOffers } from "@/lib/offers-repo";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/pays/")({
  loader: async () => ({ offers: await fetchPublishedOffers() }),
  head: ({ params }) => {
    const t = getT(langFromParam(params.lang));
    return {
      meta: [
        { title: t.countriesPage.metaTitle },
        { name: "description", content: t.countriesPage.metaDescription },
        { property: "og:title", content: t.countriesPage.metaTitle },
        { property: "og:description", content: t.countriesPage.metaDescription },
      ],
    };
  },
  component: CountriesPage,
});

const REGIONS: Region[] = ["americas", "europe"];

function CountriesPage() {
  const { offers } = Route.useLoaderData();
  const lang = useLang();
  const t = useT();
  const params = useLangParams();

  return (
    <div>
      <PageHero
        eyebrow={t.countriesPage.eyebrow}
        title={t.countriesPage.title}
        subtitle={t.countriesPage.subtitle}
      />
      <section className="mx-auto max-w-6xl space-y-14 px-6 py-16">
        {REGIONS.map((region) => (
          <div key={region}>
            <h2 className="font-display text-3xl font-bold">{t.labels.regions[region]}</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {COUNTRIES.filter((c) => c.region === region).map((c) => (
                <Link
                  key={c.code}
                  to="/{-$lang}/pays/$countrySlug"
                  params={{ ...params, countrySlug: c.slug }}
                  className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]"
                >
                  <span className="text-4xl leading-none" aria-hidden>
                    {c.flag}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold group-hover:text-primary">
                    {c.name[lang]}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{c.tagline[lang]}</p>
                  <div className="mt-5 flex items-center justify-between text-sm">
                    <span className="font-semibold text-primary">
                      {t.countriesPage.offersCount(
                        offers.filter((o) => o.country === c.code).length,
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground group-hover:text-foreground">
                      {t.countriesPage.discover} <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
