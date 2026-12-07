import { createFileRoute, redirect } from "@tanstack/react-router";

// Ancienne page « Programmes » (Canada uniquement) : redirigée vers le guide Canada pour préserver les liens existants.
export const Route = createFileRoute("/{-$lang}/programmes")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/{-$lang}/pays/$countrySlug",
      params: { lang: params.lang, countrySlug: "canada" },
      statusCode: 301,
    });
  },
});
