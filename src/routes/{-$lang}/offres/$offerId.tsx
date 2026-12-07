import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Home,
  Languages,
  MapPin,
  Plane,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { OfferCard } from "@/components/offer-card";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { fetchPublishedOffers } from "@/lib/offers-repo";
import { VISAS } from "@/data/visas";
import { getT, langFromParam, useLang, useLangParams, useT } from "@/lib/i18n";
import { formatDate, formatSalary } from "@/lib/format";

export const Route = createFileRoute("/{-$lang}/offres/$offerId")({
  loader: async ({ params }) => {
    const offers = await fetchPublishedOffers();
    const offer = offers.find((o) => o.id === params.offerId);
    if (!offer) throw notFound();
    const similar = offers
      .filter(
        (o) => o.id !== offer.id && (o.sector === offer.sector || o.country === offer.country),
      )
      .slice(0, 3);
    return { offer, similar };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};
    const lang = langFromParam(params.lang);
    const t = getT(lang);
    const { offer } = loaderData;
    const title = t.offerPage.metaTitle(offer.title[lang], offer.city);
    return {
      meta: [
        { title },
        { name: "description", content: offer.summary[lang] },
        { property: "og:title", content: title },
        { property: "og:description", content: offer.summary[lang] },
        // Les offres d'exemple ne doivent pas être indexées.
        // Offres d'exemple et offres importées (contenu dupliqué) : pas d'indexation.
        ...(offer.demo || offer.source.type === "aggregated"
          ? [{ name: "robots", content: "noindex" }]
          : []),
      ],
    };
  },
  component: OfferPage,
});

function OfferPage() {
  const { offer, similar } = Route.useLoaderData();
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const country = COUNTRY_BY_CODE[offer.country];
  const visa = VISAS[offer.visa];

  const applyButton =
    offer.source.type === "aggregated" ? (
      <a
        href={offer.source.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.01]"
      >
        {t.offerPage.applyExternal} <ExternalLink className="h-4 w-4" />
      </a>
    ) : (
      <Link
        to="/{-$lang}/offres/$offerId/postuler"
        params={{ ...params, offerId: offer.id }}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.01]"
      >
        {t.offerPage.apply} <ArrowRight className="h-4 w-4" />
      </Link>
    );

  return (
    <div className="pb-24 md:pb-0">
      <section className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-6 py-10 md:py-14">
          <Link
            to="/{-$lang}/offres"
            params={params}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> {t.offerPage.back}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium">
              {t.labels.sectors[offer.sector]}
            </span>
            <span className="rounded-full bg-background px-2.5 py-1 text-xs font-medium">
              {t.labels.contracts[offer.contract]}
            </span>
            {offer.demo && (
              <span className="rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {t.demo.badge}
              </span>
            )}
          </div>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-5xl">
            {offer.title[lang]}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              {offer.employer.name[lang]}
              {offer.employer.verified && (
                <span className="inline-flex items-center gap-1 text-primary">
                  <BadgeCheck className="h-4 w-4" /> {t.offer.verified}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> {country.flag} {offer.city}, {country.name[lang]}
            </span>
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          {offer.demo && <DemoBanner />}

          <div>
            <h2 className="font-display text-2xl font-bold">{t.offerPage.about}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{offer.summary[lang]}</p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold">{t.offerPage.requirements}</h2>
            <ul className="mt-4 space-y-2">
              {offer.requirements[lang].map((r) => (
                <li key={r} className="flex gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-primary" />
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-accent/40 p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <ShieldCheck className="h-6 w-6 text-primary" /> {t.offerPage.visa}
            </h2>
            <p className="mt-4 font-semibold">{visa.name[lang]}</p>
            <p className="mt-1 text-sm font-medium text-primary">
              {offer.sponsorship ? t.offerPage.visaSponsored : t.offerPage.visaNotSponsored}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {visa.summary[lang]}
            </p>
            <Link
              to="/{-$lang}/pays/$countrySlug"
              params={{ ...params, countrySlug: country.slug }}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {t.offerPage.countryGuide(country.name[lang])} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-lg font-bold">{t.offerPage.conditions}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <Fact
                icon={<Wallet className="h-4 w-4" />}
                label={t.offerPage.salary}
                value={formatSalary(offer.salary, lang)}
              />
              <Fact
                icon={<MapPin className="h-4 w-4" />}
                label={t.offerPage.location}
                value={`${offer.city}, ${country.name[lang]}`}
              />
              <Fact
                icon={<Briefcase className="h-4 w-4" />}
                label={t.offerPage.contract}
                value={t.labels.contracts[offer.contract]}
              />
              <Fact
                icon={<Languages className="h-4 w-4" />}
                label={t.offerPage.languages}
                value={offer.languages
                  .map((l) => `${t.labels.languages[l.lang]} ${l.level}`)
                  .join(" · ")}
              />
              <Fact
                icon={<GraduationCap className="h-4 w-4" />}
                label={t.offerPage.experience}
                value={t.offer.experience(offer.experienceYears)}
              />
              <Fact
                icon={<CalendarDays className="h-4 w-4" />}
                label={t.offer.postedOn}
                value={formatDate(offer.postedAt, lang)}
              />
            </dl>
            {(offer.relocation || offer.housing) && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                {offer.relocation && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs">
                    <Plane className="h-3.5 w-3.5" /> {t.offer.relocation}
                  </span>
                )}
                {offer.housing && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs">
                    <Home className="h-3.5 w-3.5" /> {t.offer.housing}
                  </span>
                )}
              </div>
            )}
            <div className="mt-6 hidden md:block">{applyButton}</div>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {t.offerPage.applyNote}
            </p>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {offer.source.type === "aggregated" ? (
                // Attribution exigée par les conditions d'utilisation de la source (ex. « Jobs by Adzuna »).
                <a
                  href={offer.source.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline-offset-4 hover:underline"
                >
                  {t.offerPage.sourceAggregated(offer.source.name)}
                </a>
              ) : (
                t.offerPage.sourcePartner
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-secondary/40 p-6">
            <h3 className="font-display text-lg font-bold">{t.offerPage.consultTitle}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t.offerPage.consultText}</p>
            <Link
              to="/{-$lang}/consultation"
              params={params}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {t.offerPage.consultCta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </section>

      {similar.length > 0 && (
        <section className="bg-secondary/40 py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-3xl font-bold">{t.offerPage.similar}</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((o) => (
                <OfferCard key={o.id} offer={o} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Barre « Postuler » fixe sur mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 shadow-[0_-6px_20px_-10px_rgba(0,0,0,0.25)] backdrop-blur md:hidden">
        {applyButton}
      </div>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <div>
        <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  );
}
