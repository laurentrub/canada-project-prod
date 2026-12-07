import { useNavigate } from "@tanstack/react-router";
import { Briefcase, MapPin, Search, X } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { SECTORS, type Offer } from "@/data/offers";
import { useLang, useLangParams, useT } from "@/lib/i18n";

/** Barre de recherche d'offres : métier + destination, suggestions et recherches rapides par secteur. */
export function JobSearchBar({ offers }: { offers: Offer[] }) {
  const lang = useLang();
  const t = useT();
  const params = useLangParams();
  const navigate = useNavigate();
  const listId = useId();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState<CountryCode | "">("");

  // Suggestions d'autocomplétion : intitulés des offres en ligne (sans doublons).
  const suggestions = useMemo(
    () => [...new Set(offers.map((o) => o.title[lang]))].sort((a, b) => a.localeCompare(b, lang)),
    [offers, lang],
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/{-$lang}/offres",
      params,
      search: { q: q.trim() || undefined, pays: country || undefined },
    });
  };

  const fieldClass =
    "flex min-w-0 flex-1 items-center gap-3 rounded-xl px-4 py-2 transition-colors focus-within:bg-secondary/60 hover:bg-secondary/40";

  return (
    <div className="relative z-10 mx-auto -mt-12 max-w-5xl px-4 sm:px-6">
      <form
        onSubmit={submit}
        role="search"
        className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-elegant)] md:flex-row md:items-stretch"
      >
        <label className={fieldClass}>
          <Briefcase className="h-5 w-5 flex-none text-primary" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-semibold text-foreground">{t.home.searchWhat}</span>
            <span className="flex items-center">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.home.searchPlaceholder}
                list={listId}
                autoComplete="off"
                enterKeyHint="search"
                className="h-7 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label={t.home.searchClear}
                  className="grid h-6 w-6 flex-none place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          </span>
          <datalist id={listId}>
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>

        <div className="mx-2 hidden w-px self-stretch bg-border md:block" aria-hidden />

        <label className={`${fieldClass} md:max-w-xs`}>
          <MapPin className="h-5 w-5 flex-none text-primary" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-xs font-semibold text-foreground">{t.home.searchWhere}</span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value as CountryCode | "")}
              className="h-7 w-full cursor-pointer bg-transparent text-sm outline-none"
            >
              <option value="">{t.home.anyCountry}</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name[lang]}
                </option>
              ))}
            </select>
          </span>
        </label>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] md:h-auto"
        >
          <Search className="h-4 w-4" /> {t.home.search}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-sm">
        <span className="text-muted-foreground">{t.home.popular}</span>
        {SECTORS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() =>
              navigate({
                to: "/{-$lang}/offres",
                params,
                search: { secteur: s, pays: country || undefined },
              })
            }
            className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            {t.labels.sectors[s]}
          </button>
        ))}
      </div>
    </div>
  );
}
