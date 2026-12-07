import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Globe2, ShieldCheck, UserCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { getT, langFromParam, useLangParams, useT } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/employeurs")({
  head: ({ params }) => {
    const t = getT(langFromParam(params.lang));
    return {
      meta: [
        { title: t.employers.metaTitle },
        { name: "description", content: t.employers.metaDescription },
        { property: "og:title", content: t.employers.metaTitle },
        { property: "og:description", content: t.employers.metaDescription },
      ],
    };
  },
  component: EmployersPage,
});

const ICONS = [UserCheck, ShieldCheck, Globe2];

function EmployersPage() {
  const t = useT();
  const params = useLangParams();

  return (
    <div>
      <PageHero
        eyebrow={t.employers.eyebrow}
        title={t.employers.title}
        subtitle={t.employers.subtitle}
      >
        <Link
          to="/{-$lang}/contact"
          params={params}
          search={{ objet: "employer" }}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.02]"
        >
          {t.employers.cta} <ArrowRight className="h-4 w-4" />
        </Link>
      </PageHero>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {t.employers.benefits.map((b, i) => {
            const Icon = ICONS[i];
            return (
              <div
                key={b.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{b.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{b.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">{t.employers.stepsTitle}</h2>
            <p className="mt-4 flex gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4 flex-none text-primary" /> {t.employers.note}
            </p>
          </div>
          <ol className="space-y-4">
            {t.employers.steps.map((step, i) => (
              <li
                key={step}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <span className="text-sm font-medium">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
