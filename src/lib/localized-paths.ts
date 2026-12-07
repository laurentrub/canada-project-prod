// Traduction des URL anglaises.
// Les routes internes utilisent les segments français (/en/offres) ; l'URL publique
// est traduite (/en/jobs). Le routeur convertit dans les deux sens (voir router.tsx).

const EN_SEGMENTS: Record<string, string> = {
  offres: "jobs",
  pays: "destinations",
  employeurs: "employers",
  "a-propos": "about",
  evaluation: "assessment",
  connexion: "login",
  inscription: "signup",
  compte: "account",
  "mot-de-passe-oublie": "forgot-password",
  "reinitialiser-mot-de-passe": "reset-password",
  cgu: "terms",
  confidentialite: "privacy",
  "mentions-legales": "legal-notice",
  postuler: "apply",
};

const EN_COUNTRY_SLUGS: Record<string, string> = {
  belgique: "belgium",
  suisse: "switzerland",
  allemagne: "germany",
  "etats-unis": "united-states",
};

function invert(map: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
}

const EN_SEGMENTS_INV = invert(EN_SEGMENTS);
const EN_COUNTRY_SLUGS_INV = invert(EN_COUNTRY_SLUGS);

function translate(
  pathname: string,
  segments: Record<string, string>,
  countries: Record<string, string>,
  countrySection: string,
): string {
  const parts = pathname.split("/");
  // parts[0] = "", parts[1] = "en", parts[2] = section, parts[3] = slug
  if (parts[1] !== "en" || parts.length < 3) return pathname;
  const section = parts[2];
  parts[2] = segments[section] ?? section;
  if (section === countrySection && parts[3]) {
    parts[3] = countries[parts[3]] ?? parts[3];
  }
  // /en/offres/<id>/postuler ⇄ /en/jobs/<id>/apply
  if (parts[4]) parts[4] = segments[parts[4]] ?? parts[4];
  return parts.join("/");
}

/** URL publique → route interne : /en/jobs → /en/offres */
export function toInternalPath(pathname: string): string {
  return translate(pathname, EN_SEGMENTS_INV, EN_COUNTRY_SLUGS_INV, "destinations");
}

/** Route interne → URL publique : /en/offres → /en/jobs */
export function toPublicPath(pathname: string): string {
  return translate(pathname, EN_SEGMENTS, EN_COUNTRY_SLUGS, "pays");
}
