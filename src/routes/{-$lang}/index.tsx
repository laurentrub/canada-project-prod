import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, FileCheck2, Search, Send } from "lucide-react";
import { HeroSlider } from "@/components/hero-slider";
import { JobSearchBar } from "@/components/job-search-bar";
import { OfferCard } from "@/components/offer-card";
import { COUNTRIES } from "@/data/countries";
import { fetchPublishedOffers } from "@/lib/offers-repo";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/")({
  loader: async () => ({ offers: await fetchPublishedOffers() }),
  head: ({ params }) => {
    const t = getT(langFromParam(params.lang));
    return {
      meta: [
        { title: t.home.metaTitle },
        { name: "description", content: t.meta.defaultDescription },
        { property: "og:title", content: t.home.metaTitle },
        { property: "og:description", content: t.meta.defaultDescription },
      ],
    };
  },
  component: Home,
});

const STEP_ICONS = [Search, Send, FileCheck2];

function Home() {
  const { offers } = Route.useLoaderData();
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  return (
    <div>
      {/* HERO : diaporama des destinations + recherche */}
      <HeroSlider offers={offers} />
      <JobSearchBar offers={offers} />

      {/* DESTINATIONS */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          {t.home.destinationsEyebrow}
        </p>
        <h2 className="mt-2 font-display text-4xl font-bold">{t.home.destinationsTitle}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COUNTRIES.map((c) => (
            <Link
              key={c.code}
              to="/{-$lang}/pays/$countrySlug"
              params={{ ...params, countrySlug: c.slug }}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <span className="text-3xl leading-none" aria-hidden>
                {c.flag}
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-semibold group-hover:text-primary">
                  {c.name[lang]}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.tagline[lang]}</p>
                <p className="mt-2 text-xs font-semibold text-primary">
                  {t.countriesPage.offersCount(offers.filter((o) => o.country === c.code).length)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* LATEST OFFERS */}
      <section className="bg-secondary/40 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                {t.home.latestEyebrow}
              </p>
              <h2 className="mt-2 font-display text-4xl font-bold">{t.home.latestTitle}</h2>
            </div>
            <Link
              to="/{-$lang}/offres"
              params={params}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              {t.home.seeAll} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.slice(0, 6).map((o) => (
              <OfferCard key={o.id} offer={o} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          {t.home.howEyebrow}
        </p>
        <h2 className="mt-2 font-display text-4xl font-bold">{t.home.howTitle}</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {t.home.steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-sm font-semibold text-muted-foreground">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.desc}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* TRUST */}
      <section className="bg-secondary/40 py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              {t.home.trustEyebrow}
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold">{t.home.trustTitle}</h2>
            <p className="mt-4 text-muted-foreground">{t.home.trustText}</p>
          </div>
          <ul className="space-y-4">
            {t.home.trust.map((item) => (
              <li key={item} className="flex gap-3 rounded-xl border border-border bg-card p-4">
                <CheckCircle2 className="h-5 w-5 flex-none text-primary" />
                <span className="text-sm">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* EMPLOYER CTA */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div
          className="overflow-hidden rounded-3xl p-10 text-center md:p-16"
          style={{ background: "var(--gradient-hero)" }}
        >
          <h2 className="font-display text-4xl font-bold text-primary-foreground md:text-5xl">
            {t.home.employerTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">{t.home.employerText}</p>
          <Link
            to="/{-$lang}/employeurs"
            params={params}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-primary transition-transform hover:scale-[1.02]"
          >
            {t.home.employerCta} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
