import { Link } from "@tanstack/react-router";
import { BadgeCheck, Home, MapPin, Plane, ShieldCheck } from "lucide-react";
import type { Offer } from "@/data/offers";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { VISAS } from "@/data/visas";
import { useLang, useT, langParams } from "@/lib/i18n";
import { formatSalary } from "@/lib/format";

export function OfferCard({ offer }: { offer: Offer }) {
  const lang = useLang();
  const t = useT();
  const country = COUNTRY_BY_CODE[offer.country];

  return (
    <Link
      to="/{-$lang}/offres/$offerId"
      params={{ ...langParams(lang), offerId: offer.id }}
      className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
          {t.labels.sectors[offer.sector]}
        </span>
        {offer.demo && (
          <span className="rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {t.demo.badge}
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-lg font-semibold leading-snug group-hover:text-primary">
        {offer.title[lang]}
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
        {offer.employer.name[lang]}
        {offer.employer.verified && (
          <BadgeCheck className="h-4 w-4 text-primary" aria-label={t.offer.verified} />
        )}
      </p>

      <p className="mt-3 flex items-center gap-1.5 text-sm">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <span>
          {country.flag} {offer.city}, {country.name[lang]}
        </span>
      </p>
      <p className="mt-1 text-sm font-semibold">{formatSalary(offer.salary, lang)}</p>

      <div className="mt-4 flex flex-wrap gap-1.5 pt-1">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
            offer.sponsorship ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {offer.sponsorship ? t.offer.sponsorship : t.offer.noSponsorship}
        </span>
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
          {VISAS[offer.visa].name[lang]}
        </span>
        {offer.relocation && (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            <Plane className="h-3.5 w-3.5" /> {t.offer.relocation}
          </span>
        )}
        {offer.housing && (
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            <Home className="h-3.5 w-3.5" /> {t.offer.housing}
          </span>
        )}
      </div>
    </Link>
  );
}
