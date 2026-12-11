import type { Localized } from "@/lib/i18n";
import type { VisaId } from "./visas";

export type CountryCode = "ca" | "fr" | "be" | "ch" | "de" | "us";
export type Region = "americas" | "europe";

export type Country = {
  code: CountryCode;
  slug: string;
  name: Localized;
  flag: string;
  region: Region;
  currency: "CAD" | "EUR" | "CHF" | "USD";
  workLanguages: Localized;
  tagline: Localized;
  overview: Localized;
  visas: VisaId[];
  tips: Localized<string[]>;
};

// Contenu général — à faire relire par un conseiller avant la mise en ligne.
export const COUNTRIES: Country[] = [
  {
    code: "ca",
    slug: "canada",
    name: { fr: "Canada", en: "Canada" },
    flag: "🇨🇦",
    region: "americas",
    currency: "CAD",
    workLanguages: {
      fr: "Anglais, français (Québec, Nouveau-Brunswick…)",
      en: "English, French (Quebec, New Brunswick…)",
    },
    tagline: {
      fr: "Pénuries de main-d'œuvre et voies claires vers la résidence permanente.",
      en: "Labour shortages and clear pathways to permanent residence.",
    },
    overview: {
      fr: "Le Canada recrute activement à l'international, en particulier dans la santé, les métiers spécialisés, le transport et la technologie. Un permis de travail permet d'acquérir une expérience canadienne, souvent décisive pour obtenir ensuite la résidence permanente. Les candidats francophones bénéficient de voies dédiées hors Québec.",
      en: "Canada actively recruits internationally, especially in healthcare, skilled trades, transport and technology. A work permit lets you gain Canadian experience, often decisive for later obtaining permanent residence. French speakers benefit from dedicated pathways outside Quebec.",
    },
    visas: ["ca-lmia", "ca-francophone", "ca-iec", "ca-express"],
    tips: {
      fr: [
        "Les professions réglementées (infirmiers, ingénieurs, électriciens…) exigent une reconnaissance par l'ordre provincial.",
        "Le Québec a ses propres règles de sélection (CAQ, PSTQ) en plus des démarches fédérales.",
        "Un test de langue (TEF, TCF, IELTS, CELPIP) est demandé dans la plupart des démarches.",
      ],
      en: [
        "Regulated professions (nurses, engineers, electricians…) require recognition by the provincial regulator.",
        "Quebec has its own selection rules (CAQ, PSTQ) on top of federal procedures.",
        "A language test (TEF, TCF, IELTS, CELPIP) is required for most applications.",
      ],
    },
  },
  {
    code: "fr",
    slug: "france",
    name: { fr: "France", en: "France" },
    flag: "🇫🇷",
    region: "europe",
    currency: "EUR",
    workLanguages: { fr: "Français", en: "French" },
    tagline: {
      fr: "Métiers en tension et titre « Talent » pour les profils qualifiés.",
      en: 'Shortage occupations and the "Talent" permit for qualified profiles.',
    },
    overview: {
      fr: "La France recrute hors UE notamment dans la santé, le bâtiment, l'hôtellerie-restauration et l'informatique. Les métiers en tension bénéficient d'une procédure facilitée, et les profils hautement qualifiés peuvent obtenir un titre « Talent » pluriannuel.",
      en: 'France recruits from outside the EU especially in healthcare, construction, hospitality and IT. Shortage occupations benefit from a faster procedure, and highly qualified profiles can obtain a multi-year "Talent" permit.',
    },
    visas: ["fr-talent", "fr-salarie", "eu-bluecard"],
    tips: {
      fr: [
        "Les diplômes de santé hors UE passent par une procédure d'autorisation d'exercice.",
        "Un niveau de français B1 minimum est généralement attendu, B2 dans la santé.",
        "Les citoyens de l'UE n'ont besoin d'aucun titre pour travailler en France.",
      ],
      en: [
        "Non-EU healthcare qualifications go through an authorisation-to-practise procedure.",
        "At least B1 French is usually expected, B2 in healthcare.",
        "EU citizens need no permit to work in France.",
      ],
    },
  },
  {
    code: "be",
    slug: "belgique",
    name: { fr: "Belgique", en: "Belgium" },
    flag: "🇧🇪",
    region: "europe",
    currency: "EUR",
    workLanguages: {
      fr: "Français, néerlandais, anglais (tech)",
      en: "French, Dutch, English (tech)",
    },
    tagline: {
      fr: "Un marché trilingue au cœur de l'Europe.",
      en: "A trilingual job market at the heart of Europe.",
    },
    overview: {
      fr: "La Belgique recherche des infirmiers, techniciens, ingénieurs et développeurs. Le permis unique combine travail et séjour ; les compétences sont régionales, ce qui fait varier les listes de métiers en pénurie entre Bruxelles, la Wallonie et la Flandre.",
      en: "Belgium is looking for nurses, technicians, engineers and developers. The single permit combines work and residence; powers are regional, so shortage lists differ between Brussels, Wallonia and Flanders.",
    },
    visas: ["be-single", "eu-bluecard"],
    tips: {
      fr: [
        "Vérifiez la langue de travail : français en Wallonie, néerlandais en Flandre, souvent les deux à Bruxelles.",
        "Les professions de santé nécessitent un visa et un agrément délivrés par le SPF Santé publique.",
      ],
      en: [
        "Check the working language: French in Wallonia, Dutch in Flanders, often both in Brussels.",
        "Healthcare professions require a licence and recognition from the Federal Public Service Health.",
      ],
    },
  },
  {
    code: "ch",
    slug: "suisse",
    name: { fr: "Suisse", en: "Switzerland" },
    flag: "🇨🇭",
    region: "europe",
    currency: "CHF",
    workLanguages: {
      fr: "Français, allemand, italien, anglais (tech)",
      en: "French, German, Italian, English (tech)",
    },
    tagline: {
      fr: "Salaires élevés, accès sélectif pour les profils hors UE.",
      en: "High salaries, selective access for non-EU profiles.",
    },
    overview: {
      fr: "La Suisse offre parmi les salaires les plus élevés d'Europe. Les citoyens UE/AELE bénéficient de la libre circulation ; pour les autres nationalités, l'accès est limité par des contingents et réservé aux profils qualifiés.",
      en: "Switzerland offers some of the highest salaries in Europe. EU/EFTA citizens benefit from free movement; for other nationalities, access is limited by quotas and reserved for qualified profiles.",
    },
    visas: ["ch-permit"],
    tips: {
      fr: [
        "Le coût de la vie est élevé : comparez le salaire net au loyer local.",
        "La Suisse romande travaille en français, la Suisse alémanique en allemand.",
      ],
      en: [
        "The cost of living is high: compare net salary with local rents.",
        "French-speaking Switzerland works in French, German-speaking Switzerland in German.",
      ],
    },
  },
  {
    code: "de",
    slug: "allemagne",
    name: { fr: "Allemagne", en: "Germany" },
    flag: "🇩🇪",
    region: "europe",
    currency: "EUR",
    workLanguages: { fr: "Allemand, anglais (tech)", en: "German, English (tech)" },
    tagline: {
      fr: "Premier marché européen, ouvert aux travailleurs qualifiés.",
      en: "Europe's largest economy, open to skilled workers.",
    },
    overview: {
      fr: "L'Allemagne a assoupli sa loi sur l'immigration des travailleurs qualifiés et recrute massivement dans les soins, l'artisanat, l'industrie et l'informatique. La reconnaissance des diplômes est l'étape clé ; la carte opportunité permet de venir chercher un emploi sur place.",
      en: "Germany has relaxed its skilled immigration law and is hiring heavily in care, trades, industry and IT. Recognition of qualifications is the key step; the Opportunity Card lets you come and look for work on site.",
    },
    visas: ["de-skilled", "eu-bluecard", "de-opportunity"],
    tips: {
      fr: [
        "Hors tech, un niveau d'allemand B1–B2 est presque toujours exigé.",
        "Lancez la reconnaissance de votre diplôme (Anerkennung) le plus tôt possible.",
      ],
      en: [
        "Outside tech, B1–B2 German is almost always required.",
        "Start the recognition of your qualification (Anerkennung) as early as possible.",
      ],
    },
  },
  {
    code: "us",
    slug: "etats-unis",
    name: { fr: "États-Unis", en: "United States" },
    flag: "🇺🇸",
    region: "americas",
    currency: "USD",
    workLanguages: { fr: "Anglais", en: "English" },
    tagline: {
      fr: "Des salaires élevés, mais des visas très encadrés.",
      en: "High salaries, but tightly regulated visas.",
    },
    overview: {
      fr: "Les États-Unis offrent des salaires élevés dans la tech, la santé et l'ingénierie, mais l'accès dépend presque toujours d'un parrainage employeur. Plusieurs visas sont plafonnés ou attribués par tirage au sort, et les règles évoluent rapidement.",
      en: "The United States offers high salaries in tech, healthcare and engineering, but access almost always depends on employer sponsorship. Several visas are capped or allocated by lottery, and the rules change quickly.",
    },
    visas: ["us-h1b", "us-tn", "us-l1", "us-h2b", "us-h2a", "us-eb3"],
    tips: {
      fr: [
        "Le statut TN est une voie rapide réservée aux Canadiens et Mexicains.",
        "Les infirmiers étrangers doivent réussir le NCLEX et obtenir une licence d'État.",
        "Faites toujours valider votre stratégie par un avocat en immigration américain.",
      ],
      en: [
        "TN status is a fast track reserved for Canadians and Mexicans.",
        "Foreign-trained nurses must pass the NCLEX and obtain a state licence.",
        "Always have your strategy checked by a US immigration attorney.",
      ],
    },
  },
];

export const COUNTRY_BY_CODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c])) as Record<
  CountryCode,
  Country
>;

export function findCountryBySlug(slug: string): Country | undefined {
  return COUNTRIES.find((c) => c.slug === slug);
}
