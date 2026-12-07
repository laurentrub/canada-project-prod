import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";

// Segment de langue optionnel : "/offres" = français, "/en/offres" = anglais.
export const Route = createFileRoute("/{-$lang}")({
  beforeLoad: ({ params }) => {
    if (params.lang !== undefined && params.lang !== "en") {
      throw notFound();
    }
  },
  component: Outlet,
});
