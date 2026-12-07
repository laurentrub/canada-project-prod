import { createFileRoute } from "@tanstack/react-router";
import { Award, HeartHandshake, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { getT, langFromParam, useT } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/a-propos")({
  head: ({ params }) => {
    const t = getT(langFromParam(params.lang));
    return {
      meta: [
        { title: t.about.metaTitle },
        { name: "description", content: t.about.metaDescription },
        { property: "og:title", content: t.about.metaTitle },
        { property: "og:description", content: t.about.metaDescription },
      ],
    };
  },
  component: AboutPage,
});

const ICONS = [ShieldCheck, HeartHandshake, Award];

function AboutPage() {
  const t = useT();
  return (
    <div>
      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} subtitle={t.about.subtitle} />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {t.about.values.map((v, i) => {
            const Icon = ICONS[i];
            return (
              <div
                key={v.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 grid gap-12 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">{t.about.missionTitle}</h2>
            <p className="mt-4 text-muted-foreground">{t.about.mission}</p>
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold">{t.about.approachTitle}</h2>
            <p className="mt-4 text-muted-foreground">{t.about.approach}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
