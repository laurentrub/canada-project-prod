import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Coins, Info, Languages, Lightbulb } from "lucide-react";
import { OfferCard } from "@/components/offer-card";
import { findCountryBySlug } from "@/data/countries";
import { fetchPublishedOffers } from "@/lib/offers-repo";
import { VISAS } from "@/data/visas";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/pays/$countrySlug")({
  loader: async ({ params }) => {
    const country = findCountryBySlug(params.countrySlug);
    if (!country) throw notFound();
    const offers = (await fetchPublishedOffers()).filter((o) => o.country === country.code);
    return { country, offers };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};
    const lang = langFromParam(params.lang);
    const t = getT(lang);
    const { country } = loaderData;
    const title = t.countryPage.metaTitle(country.name[lang]);
    return {
      meta: [
        { title },
        { name: "description", content: country.tagline[lang] },
        { property: "og:title", content: title },
        { property: "og:description", content: country.tagline[lang] },
      ],
    };
  },
  component: CountryPage,
});

function CountryPage() {
  const { country, offers } = Route.useLoaderData();
  const lang = useLang();
  const t = useT();
  const params = useLangParams();

  return (
    <div>
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
          <Link
            to="/{-$lang}/pays"
            params={params}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> {t.countryPage.back}
          </Link>
          <div className="mt-6 flex items-center gap-4">
            <span className="text-5xl leading-none" aria-hidden>
              {country.flag}
            </span>
            <h1 className="font-display text-4xl font-bold md:text-5xl">{country.name[lang]}</h1>
          </div>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{country.tagline[lang]}</p>
          <div className="mt-6 flex flex-wrap gap-6 text-sm">
            <span className="inline-flex items-center gap-2">
              <Languages className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">{t.countryPage.workLanguages}</span>{" "}
              <span className="font-medium">{country.workLanguages[lang]}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Coins className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">{t.countryPage.currency}</span>{" "}
              <span className="font-medium">{country.currency}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-14 lg:grid-cols-[1fr_320px]">
        <div className="space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold">{t.countryPage.overview}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{country.overview[lang]}</p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold">{t.countryPage.visas}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {country.visas.map((id) => {
                const visa = VISAS[id];
                return (
                  <div
                    key={id}
                    className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]"
                  >
                    <h3 className="font-display text-lg font-semibold">{visa.name[lang]}</h3>
                    <span
                      className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        visa.employerSponsored
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {visa.employerSponsored
                        ? t.countryPage.employerSponsored
                        : t.countryPage.selfApplied}
                    </span>
                    <p className="mt-3 text-sm text-muted-foreground">{visa.summary[lang]}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:self-start">
          <div className="rounded-2xl border border-primary/20 bg-accent/40 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <Lightbulb className="h-5 w-5 text-primary" /> {t.countryPage.tips}
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {country.tips[lang].map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
          <p className="flex gap-2 text-xs text-muted-foreground">
            <Info className="h-4 w-4 flex-none" /> {t.countryPage.disclaimer}
          </p>
        </aside>
      </section>

      <section className="bg-secondary/40 py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-display text-3xl font-bold">
              {t.countryPage.offers(country.name[lang])}
            </h2>
            <Link
              to="/{-$lang}/offres"
              params={params}
              search={{ pays: country.code }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              {t.countryPage.allOffers} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {offers.length === 0 ? (
            <p className="mt-8 text-muted-foreground">{t.countryPage.noOffers}</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {offers.slice(0, 6).map((o) => (
                <OfferCard key={o.id} offer={o} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
