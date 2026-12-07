import { Link, useLocation } from "@tanstack/react-router";
import { Globe2, Languages, Menu, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { langParams, useLang, useT } from "@/lib/i18n";

const NAV = [
  { to: "/{-$lang}", key: "home" },
  { to: "/{-$lang}/offres", key: "offers" },
  { to: "/{-$lang}/pays", key: "destinations" },
  { to: "/{-$lang}/employeurs", key: "employers" },
  { to: "/{-$lang}/evaluation", key: "assessment" },
  { to: "/{-$lang}/a-propos", key: "about" },
  { to: "/{-$lang}/contact", key: "contact" },
] as const;

function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const next = lang === "fr" ? "en" : "fr";
  return (
    <Link
      to="."
      params={(prev: Record<string, unknown>) => ({ ...prev, ...langParams(next) })}
      search={(prev: Record<string, unknown>) => prev}
      aria-label={t.nav.switchLangAria}
      hrefLang={next}
      className={className}
    >
      <Languages className="h-4 w-4" />
      <span>{t.nav.switchLangShort}</span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const lang = useLang();
  const t = useT();
  const params = langParams(lang);
  const { session } = useAuth();
  const accountLabel = session ? t.auth.account : t.auth.loginTitle;

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          to="/{-$lang}"
          params={params}
          className="flex items-center gap-2 font-display text-lg font-bold"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Globe2 className="h-4 w-4" />
          </span>
          {BRAND.name}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-5 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              params={params}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
              activeOptions={{ exact: item.key === "home" }}
            >
              {t.nav[item.key]}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent" />

          <Link
            to={session ? "/{-$lang}/compte" : "/{-$lang}/connexion"}
            params={params}
            aria-label={accountLabel}
            title={accountLabel}
            className="grid h-9 w-9 place-items-center rounded-full border border-border text-foreground transition-colors hover:bg-accent"
          >
            <UserRound className="h-4 w-4" />
          </Link>

          {/* Desktop CTA */}
          <Link
            to="/{-$lang}/consultation"
            params={params}
            className="hidden h-9 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-[1.02] xl:inline-flex"
          >
            {t.nav.consultation}
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-accent xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-border bg-background/95 backdrop-blur-md xl:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col px-6 py-4">
            {NAV.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                params={params}
                className="flex items-center border-b border-border/50 py-3.5 text-base font-medium text-muted-foreground transition-colors last:border-0 hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
                activeOptions={{ exact: item.key === "home" }}
              >
                {t.nav[item.key]}
              </Link>
            ))}
            <Link
              to="/{-$lang}/consultation"
              params={params}
              className="mt-4 flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)]"
            >
              {t.nav.consultation}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
