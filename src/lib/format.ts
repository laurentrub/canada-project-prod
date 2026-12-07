import type { Offer } from "@/data/offers";
import { getT, LOCALES, type Lang } from "@/lib/i18n";

export function formatSalary(salary: Offer["salary"], lang: Lang): string {
  if (!salary) return getT(lang).offer.salaryUnknown;
  const fmt = new Intl.NumberFormat(LOCALES[lang], {
    style: "currency",
    currency: salary.currency,
    maximumFractionDigits: 0,
  });
  const range =
    salary.min === salary.max
      ? fmt.format(salary.min)
      : `${fmt.format(salary.min)} – ${fmt.format(salary.max)}`;
  return `${range} ${getT(lang).labels.periods[salary.period]}`;
}

export function formatDate(iso: string, lang: Lang): string {
  // Date à midi UTC pour éviter tout décalage de jour selon le fuseau.
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALES[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
