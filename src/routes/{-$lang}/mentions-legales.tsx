import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { LEGAL } from "@/content/legal";
import { langFromParam } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/mentions-legales")({
  head: ({ params }) => ({
    meta: [{ title: LEGAL.notice[langFromParam(params.lang)].metaTitle }],
  }),
  component: MentionsLegales,
});

function MentionsLegales() {
  return <LegalPage id="notice" />;
}
