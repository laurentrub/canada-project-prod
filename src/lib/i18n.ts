import { useParams } from "@tanstack/react-router";
import { fr } from "@/i18n/fr";
import { en } from "@/i18n/en";

export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** Contenu traduit : une valeur par langue. */
export type Localized<T = string> = Record<Lang, T>;

export const dictionaries = { fr, en } as const;
export type Dict = typeof fr;

export const LOCALES: Record<Lang, string> = { fr: "fr-FR", en: "en-US" };

/** Le français est la langue par défaut (pas de préfixe), l'anglais est servi sous /en. */
export function langFromParam(param: string | undefined): Lang {
  return param === "en" ? "en" : "fr";
}

/** Paramètres de route à passer aux <Link> pour rester dans la langue courante. */
export function langParams(lang: Lang) {
  return { lang: lang === "en" ? ("en" as const) : undefined };
}

export function getT(lang: Lang): Dict {
  return dictionaries[lang];
}

export function useLang(): Lang {
  const params = useParams({ strict: false }) as { lang?: string };
  return langFromParam(params.lang);
}

export function useT(): Dict {
  return getT(useLang());
}

export function useLangParams() {
  return langParams(useLang());
}

/** Retire le préfixe de langue d'un chemin : "/en/offres" → "/offres". */
export function stripLang(pathname: string): string {
  return pathname.replace(/^\/en(?=\/|$)/, "") || "/";
}
