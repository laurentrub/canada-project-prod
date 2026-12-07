import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  type ErrorComponentProps,
  HeadContent,
  useRouter,
  useLocation,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Search } from "lucide-react";

import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AuthProvider } from "@/lib/auth";
import { stripLang, useLang, useLangParams, useT } from "@/lib/i18n";

function NotFoundComponent() {
  const t = useT();
  const params = useLangParams();
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-24">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t.notFound.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.notFound.text}</p>
        <div className="mt-6">
          <Link
            to="/{-$lang}"
            params={params}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.notFound.home}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t.error.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t.error.text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.error.retry}
          </button>
          <a
            href={lang === "en" ? "/en" : "/"}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t.error.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const isAdmin = location.pathname.startsWith("/admin");
  const path = stripLang(location.pathname);
  // Pas de barre « Voir les offres » sur les offres (la fiche a sa propre barre « Postuler »),
  // l'évaluation et l'administration.
  const hideStickyCta = isAdmin || path.startsWith("/evaluation") || path.startsWith("/offres");

  // Application monopage : on tient à jour la langue du document (lecteurs d'écran, traduction auto).
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {/* Titres et balises meta déclarés par chaque route (head). */}
        <HeadContent />
        <div className="flex min-h-screen flex-col">
          {!isAdmin && <SiteHeader />}
          <main className={`flex-1 ${hideStickyCta ? "" : "pb-20 md:pb-0"}`}>
            <Outlet />
          </main>
          {!isAdmin && <SiteFooter />}
          {!hideStickyCta && (
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 shadow-[0_-6px_20px_-10px_rgba(0,0,0,0.25)] backdrop-blur md:hidden">
              <Link
                to="/{-$lang}/offres"
                params={params}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-[var(--shadow-elegant)]"
              >
                <Search className="h-5 w-5" /> {t.sticky.browse}
              </Link>
            </div>
          )}
        </div>
      </AuthProvider>
    </QueryClientProvider>
  );
}
