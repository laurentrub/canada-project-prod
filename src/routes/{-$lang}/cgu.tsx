import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { LEGAL } from "@/content/legal";
import { langFromParam } from "@/lib/i18n";

export const Route = createFileRoute("/{-$lang}/cgu")({
  head: ({ params }) => ({
    meta: [{ title: LEGAL.terms[langFromParam(params.lang)].metaTitle }],
  }),
  component: Cgu,
});

function Cgu() {
  return <LegalPage id="terms" />;
}
