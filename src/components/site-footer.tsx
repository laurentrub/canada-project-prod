import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useLangParams, useT } from "@/lib/i18n";

export function SiteFooter() {
  const t = useT();
  const params = useLangParams();

  return (
    <footer className="border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-lg font-bold">{BRAND.name}</h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t.footer.tagline}</p>
          <p className="mt-4 flex max-w-sm gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 flex-none text-primary" />
            {t.footer.noFees}
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{t.footer.navigation}</p>
          <ul className="mt-3 space-y-2 text-muted-foreground">
            <li>
              <Link to="/{-$lang}/offres" params={params} className="hover:text-foreground">
                {t.nav.offers}
              </Link>
            </li>
            <li>
              <Link to="/{-$lang}/pays" params={params} className="hover:text-foreground">
                {t.nav.destinations}
              </Link>
            </li>
            <li>
              <Link to="/{-$lang}/employeurs" params={params} className="hover:text-foreground">
                {t.nav.employers}
              </Link>
            </li>
            <li>
              <Link to="/{-$lang}/evaluation" params={params} className="hover:text-foreground">
                {t.nav.assessment}
              </Link>
            </li>
            <li>
              <Link to="/{-$lang}/a-propos" params={params} className="hover:text-foreground">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link to="/{-$lang}/contact" params={params} className="hover:text-foreground">
                {t.nav.contact}
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold">{t.footer.contact}</p>
          <ul className="mt-3 space-y-2 text-muted-foreground">
            <li>{BRAND.email}</li>
            <li>{t.footer.online}</li>
            <li>{t.footer.response}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        <span>
          © {new Date().getFullYear()} {BRAND.name}. {t.footer.rights}
        </span>
        <span className="mx-2">·</span>
        <Link to="/{-$lang}/mentions-legales" params={params} className="hover:text-foreground">
          {t.footer.legalNotice}
        </Link>
        <span className="mx-2">·</span>
        <Link to="/{-$lang}/confidentialite" params={params} className="hover:text-foreground">
          {t.footer.privacy}
        </Link>
        <span className="mx-2">·</span>
        <Link to="/{-$lang}/cgu" params={params} className="hover:text-foreground">
          {t.footer.terms}
        </Link>
      </div>
    </footer>
  );
}
