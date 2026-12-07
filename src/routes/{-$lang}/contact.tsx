import { createFileRoute } from "@tanstack/react-router";
import { Briefcase, Clock, Globe2, Mail } from "lucide-react";
import { useState } from "react";
import { FormError } from "@/components/auth-card";
import { PageHero } from "@/components/page-hero";
import { fetchOffer } from "@/lib/offers-repo";
import { BRAND } from "@/lib/brand";
import { getT, langFromParam, useLang, useT } from "@/lib/i18n";

const SUBJECTS = ["apply", "visa", "employer", "other"] as const;
type Subject = (typeof SUBJECTS)[number];

type ContactSearch = { offre?: string; objet?: Subject };

export const Route = createFileRoute("/{-$lang}/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => ({
    offre: typeof search.offre === "string" ? search.offre : undefined,
    objet: SUBJECTS.find((s) => s === search.objet),
  }),
  loaderDeps: ({ search }) => ({ offre: search.offre }),
  loader: async ({ deps }) => ({
    offer: deps.offre ? await fetchOffer(deps.offre) : undefined,
  }),
  head: ({ params }) => {
    const t = getT(langFromParam(params.lang));
    return {
      meta: [
        { title: t.contact.metaTitle },
        { name: "description", content: t.contact.metaDescription },
        { property: "og:title", content: t.contact.metaTitle },
        { property: "og:description", content: t.contact.metaDescription },
      ],
    };
  },
  component: ContactPage,
});

function ContactPage() {
  const lang = useLang();
  const t = useT();
  const search = Route.useSearch();
  const { offer } = Route.useLoaderData();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultSubject: Subject = offer ? "apply" : (search.objet ?? "other");
  const inputClass = "mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm";

  return (
    <div>
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} subtitle={t.contact.subtitle} />

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <InfoRow icon={<Mail className="h-4 w-4" />} title={t.contact.emailTitle}>
            <p className="text-sm text-muted-foreground">{BRAND.email}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t.contact.emailNote}</p>
          </InfoRow>
          <InfoRow icon={<Globe2 className="h-4 w-4" />} title={t.contact.onlineTitle}>
            <p className="text-sm text-muted-foreground">{t.contact.onlineText}</p>
          </InfoRow>
          <InfoRow icon={<Clock className="h-4 w-4" />} title={t.contact.delayTitle}>
            <p className="text-sm text-muted-foreground">{t.contact.delayText}</p>
          </InfoRow>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const field = (k: string) => String(form.get(k) ?? "").trim();
            setBusy(true);
            setError(null);
            const subject = (SUBJECTS.find((x) => x === field("subject")) ?? "other") as Subject;
            // Même circuit que le site existant : contact_submissions + emails (équipe et accusé de réception).
            const res = await fetch("/api/contact", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                first_name: field("firstName"),
                last_name: field("lastName"),
                email: field("email"),
                country: field("country"),
                nationality: field("nationality"),
                program: offer
                  ? `${t.contact.subjects[subject]} — ${offer.title[lang]} (${offer.id})`
                  : t.contact.subjects[subject],
                message: field("message"),
                lang,
              }),
            }).catch(() => null);
            const error = !res?.ok;
            setBusy(false);
            if (error) {
              setError(t.auth.errors.generic);
              return;
            }
            setSent(true);
          }}
          className="space-y-4 rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-card)]"
        >
          {sent ? (
            <div className="py-12 text-center">
              <h3 className="font-display text-2xl font-bold">{t.contact.sentTitle}</h3>
              <p className="mt-2 text-muted-foreground">{t.contact.sentText}</p>
            </div>
          ) : (
            <>
              {offer && (
                <div className="flex items-start gap-3 rounded-xl bg-primary/5 p-4 text-sm">
                  <Briefcase className="mt-0.5 h-4 w-4 flex-none text-primary" />
                  <p>
                    <span className="text-muted-foreground">{t.contact.applyingFor}</span>{" "}
                    <span className="font-semibold">{offer.title[lang]}</span> — {offer.city}
                  </p>
                  <input type="hidden" name="offerId" value={offer.id} />
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t.contact.firstName} name="firstName" required />
                <Field label={t.contact.lastName} name="lastName" required />
              </div>
              <Field label={t.contact.email} name="email" type="email" required />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t.contact.country} name="country" />
                <Field label={t.contact.nationality} name="nationality" />
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor="subject">
                  {t.contact.subject}
                </label>
                <select
                  id="subject"
                  name="subject"
                  defaultValue={defaultSubject}
                  className={inputClass}
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {t.contact.subjects[s]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor="message">
                  {t.contact.message}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  defaultValue={offer ? t.contact.applyMessage(offer.title[lang]) : ""}
                  className={inputClass}
                />
              </div>
              <p className="text-xs text-muted-foreground">{t.contact.emailOnly}</p>
              <FormError message={error} />
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.01]"
              >
                {t.contact.send}
              </button>
            </>
          )}
        </form>
      </section>
    </div>
  );
}

function InfoRow({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-sm font-medium" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
      />
    </div>
  );
}
