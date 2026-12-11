// Liste ISO 3166-1 alpha-2 des pays, pour le pays de résidence des candidats et les moyens de paiement.
// Les noms sont générés par Intl.DisplayNames dans la langue de l'interface.
const CODES =
  "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(
    " ",
  );

// Zones monétaires utiles pour configurer un moyen de paiement en un clic.
export const COUNTRY_GROUPS: { label: string; codes: string[] }[] = [
  { label: "Afrique de l'Ouest (UEMOA, F CFA)", codes: ["BJ", "BF", "CI", "GW", "ML", "NE", "SN", "TG"] },
  { label: "Afrique centrale (CEMAC, F CFA)", codes: ["CM", "CF", "CG", "GA", "GQ", "TD"] },
  { label: "Maghreb", codes: ["DZ", "MA", "TN"] },
  { label: "Golfe", codes: ["AE", "BH", "KW", "OM", "QA", "SA"] },
];

export function countryFlag(code: string) {
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

const namesCache: Record<string, Intl.DisplayNames> = {};
export function countryName(code: string, lang: "fr" | "en" = "fr") {
  try {
    namesCache[lang] ??= new Intl.DisplayNames([lang], { type: "region" });
    return namesCache[lang].of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

/** Pays triés par nom dans la langue demandée. */
export function worldCountries(lang: "fr" | "en" = "fr") {
  return CODES.map((code) => ({ code, name: countryName(code, lang), flag: countryFlag(code) })).sort(
    (a, b) => a.name.localeCompare(b.name, lang),
  );
}

export function isCountryCode(value: unknown): value is string {
  return typeof value === "string" && CODES.includes(value.toUpperCase());
}
