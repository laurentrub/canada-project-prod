import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { LEGAL } from "@/content/legal";
import { langFromParam } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/confidentialite")({
  head: ({ params }) => ({
    meta: [{ title: LEGAL.privacy[langFromParam(params.lang)].metaTitle }],
  }),
  component: Confidentialite,
});

function Confidentialite() {
  return <LegalPage id="privacy" />;
}
