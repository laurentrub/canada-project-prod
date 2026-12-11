import type { Localized } from "@/lib/i18n";

export type VisaId =
  | "ca-lmia"
  | "ca-francophone"
  | "ca-iec"
  | "ca-express"
  | "fr-talent"
  | "fr-salarie"
  | "be-single"
  | "eu-bluecard"
  | "ch-permit"
  | "de-skilled"
  | "de-opportunity"
  | "us-h1b"
  | "us-tn"
  | "us-l1"
  | "us-h2b"
  | "us-h2a"
  | "us-eb3";

export type Visa = {
  id: VisaId;
  name: Localized;
  summary: Localized;
  /** L'employeur doit-il porter la démarche ? */
  employerSponsored: boolean;
};

// Informations générales — à faire valider par un conseiller réglementé avant publication.
export const VISAS: Record<VisaId, Visa> = {
  "ca-lmia": {
    id: "ca-lmia",
    name: { fr: "Permis de travail avec EIMT", en: "LMIA-based work permit" },
    summary: {
      fr: "L'employeur obtient une Étude d'impact sur le marché du travail (EIMT) démontrant qu'aucun Canadien ou résident permanent n'est disponible. Le permis est lié à cet employeur.",
      en: "The employer obtains a Labour Market Impact Assessment (LMIA) showing no Canadian or permanent resident is available. The permit is tied to that employer.",
    },
    employerSponsored: true,
  },
  "ca-francophone": {
    id: "ca-francophone",
    name: { fr: "Mobilité francophone", en: "Francophone Mobility" },
    summary: {
      fr: "Permis de travail dispensé d'EIMT pour les candidats francophones ayant une offre d'emploi au Canada hors Québec. Un test de français reconnu est exigé.",
      en: "LMIA-exempt work permit for French-speaking candidates with a job offer in Canada outside Quebec. A recognised French test is required.",
    },
    employerSponsored: true,
  },
  "ca-iec": {
    id: "ca-iec",
    name: {
      fr: "Expérience internationale Canada (PVT)",
      en: "International Experience Canada (Working Holiday)",
    },
    summary: {
      fr: "Permis de travail ouvert pour les jeunes ressortissants de pays partenaires (âge limite selon le pays). Tirage au sort annuel, pas de parrainage nécessaire.",
      en: "Open work permit for young citizens of partner countries (age limit depends on the country). Annual draw, no sponsorship needed.",
    },
    employerSponsored: false,
  },
  "ca-express": {
    id: "ca-express",
    name: {
      fr: "Entrée express (résidence permanente)",
      en: "Express Entry (permanent residence)",
    },
    summary: {
      fr: "Système de sélection pour la résidence permanente des travailleurs qualifiés. L'expérience acquise au Canada avec un permis de travail renforce nettement le dossier.",
      en: "Selection system for skilled workers' permanent residence. Experience gained in Canada on a work permit significantly strengthens a profile.",
    },
    employerSponsored: false,
  },
  "fr-talent": {
    id: "fr-talent",
    name: { fr: "Titre de séjour « Talent »", en: '"Talent" residence permit' },
    summary: {
      fr: "Ex-Passeport Talent : pour les profils qualifiés (salariés hautement qualifiés, chercheurs, carte bleue européenne…). Valable jusqu'à 4 ans, famille incluse.",
      en: "Formerly the Talent Passport: for qualified profiles (highly skilled employees, researchers, EU Blue Card…). Valid up to 4 years, family included.",
    },
    employerSponsored: true,
  },
  "fr-salarie": {
    id: "fr-salarie",
    name: {
      fr: "Autorisation de travail + titre « salarié »",
      en: 'Work authorisation + "employee" permit',
    },
    summary: {
      fr: "L'employeur demande une autorisation de travail. La procédure est facilitée pour les métiers en tension figurant sur la liste officielle.",
      en: "The employer applies for a work authorisation. The process is easier for shortage occupations on the official list.",
    },
    employerSponsored: true,
  },
  "be-single": {
    id: "be-single",
    name: { fr: "Permis unique", en: "Single permit" },
    summary: {
      fr: "Autorisation combinée de travail et de séjour, demandée par l'employeur auprès de la région compétente (Bruxelles, Wallonie ou Flandre).",
      en: "Combined work and residence authorisation, requested by the employer from the competent region (Brussels, Wallonia or Flanders).",
    },
    employerSponsored: true,
  },
  "eu-bluecard": {
    id: "eu-bluecard",
    name: { fr: "Carte bleue européenne", en: "EU Blue Card" },
    summary: {
      fr: "Pour les diplômés du supérieur (ou expérience équivalente selon le pays) avec un salaire au-dessus d'un seuil fixé par chaque État. Facilite la mobilité dans l'UE.",
      en: "For university graduates (or equivalent experience, depending on the country) with a salary above a threshold set by each state. Eases mobility within the EU.",
    },
    employerSponsored: true,
  },
  "ch-permit": {
    id: "ch-permit",
    name: { fr: "Permis L / B (hors UE/AELE)", en: "L / B permit (non-EU/EFTA)" },
    summary: {
      fr: "Contingents annuels réservés aux profils qualifiés ; l'employeur doit prouver qu'aucun candidat suisse ou UE/AELE n'est disponible. Les citoyens UE/AELE bénéficient de la libre circulation.",
      en: "Annual quotas reserved for qualified profiles; the employer must show no Swiss or EU/EFTA candidate is available. EU/EFTA citizens benefit from free movement.",
    },
    employerSponsored: true,
  },
  "de-skilled": {
    id: "de-skilled",
    name: { fr: "Visa de travailleur qualifié", en: "Skilled worker visa" },
    summary: {
      fr: "Pour les titulaires d'un diplôme ou d'une formation professionnelle reconnus en Allemagne (procédure de reconnaissance « Anerkennung »).",
      en: 'For holders of a degree or vocational qualification recognised in Germany ("Anerkennung" recognition procedure).',
    },
    employerSponsored: true,
  },
  "de-opportunity": {
    id: "de-opportunity",
    name: { fr: "Carte opportunité (Chancenkarte)", en: "Opportunity Card (Chancenkarte)" },
    summary: {
      fr: "Séjour jusqu'à un an pour chercher un emploi sur place, attribué selon un système à points (diplôme, langue, expérience, âge).",
      en: "Stay of up to one year to look for work on site, granted through a points system (qualifications, language, experience, age).",
    },
    employerSponsored: false,
  },
  "us-h1b": {
    id: "us-h1b",
    name: { fr: "Visa H-1B", en: "H-1B visa" },
    summary: {
      fr: "Professions spécialisées exigeant un diplôme universitaire. Tirage au sort annuel ; règles et frais en forte évolution depuis 2025 : à vérifier au cas par cas.",
      en: "Specialty occupations requiring a university degree. Annual lottery; rules and fees have changed significantly since 2025 — check case by case.",
    },
    employerSponsored: true,
  },
  "us-tn": {
    id: "us-tn",
    name: { fr: "Statut TN (ACEUM)", en: "TN status (USMCA)" },
    summary: {
      fr: "Réservé aux citoyens canadiens et mexicains exerçant une profession figurant sur la liste de l'accord ACEUM.",
      en: "Reserved for Canadian and Mexican citizens working in an occupation on the USMCA list.",
    },
    employerSponsored: true,
  },
  "us-l1": {
    id: "us-l1",
    name: { fr: "Visa L-1 (mutation intra-groupe)", en: "L-1 visa (intracompany transfer)" },
    summary: {
      fr: "Pour les salariés transférés vers une entité américaine du même groupe après au moins un an dans une filiale à l'étranger.",
      en: "For employees transferred to a US entity of the same group after at least one year with a foreign affiliate.",
    },
    employerSponsored: true,
  },
  "us-h2b": {
    id: "us-h2b",
    name: { fr: "Visa H-2B (saisonnier)", en: "H-2B visa (seasonal)" },
    summary: {
      fr: "Emplois saisonniers non agricoles (hôtellerie, tourisme…), soumis à un plafond annuel.",
      en: "Seasonal non-agricultural jobs (hospitality, tourism…), subject to an annual cap.",
    },
    employerSponsored: true,
  },
  "us-h2a": {
    id: "us-h2a",
    name: { fr: "Visa H-2A (agricole saisonnier)", en: "H-2A visa (seasonal agricultural)" },
    summary: {
      fr: "Emplois agricoles temporaires ou saisonniers. Pas de plafond annuel ; l'employeur fournit le logement et le transport.",
      en: "Temporary or seasonal agricultural jobs. No annual cap; the employer provides housing and transport.",
    },
    employerSponsored: true,
  },
  "us-eb3": {
    id: "us-eb3",
    name: { fr: "Carte verte EB-3", en: "EB-3 green card" },
    summary: {
      fr: "Résidence permanente parrainée par l'employeur pour travailleurs qualifiés. Délais variables selon la nationalité.",
      en: "Employer-sponsored permanent residence for skilled workers. Waiting times vary by nationality.",
    },
    employerSponsored: true,
  },
};
