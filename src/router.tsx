import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { toInternalPath, toPublicPath } from "./lib/localized-paths";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    notFoundMode: "root",
    defaultPreloadStaleTime: 0,
    // URL anglaises traduites : /en/jobs (public) ⇄ /en/offres (route interne).
    rewrite: {
      input: ({ url }) => {
        url.pathname = toInternalPath(url.pathname);
        return url;
      },
      output: ({ url }) => {
        url.pathname = toPublicPath(url.pathname);
        return url;
      },
    },
  });

  return router;
};

// Types des routes (paramètres, search, loaders) disponibles dans toute l'application.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
