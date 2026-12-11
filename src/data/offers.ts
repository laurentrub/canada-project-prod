import type { Localized } from "@/lib/i18n";
import type { CountryCode } from "./countries";
import type { VisaId } from "./visas";

export const SECTORS = [
  "health",
  "tech",
  "construction",
  "engineering",
  "hospitality",
  "transport",
  "agriculture",
] as const;
export type Sector = (typeof SECTORS)[number];

export type WorkLanguage = "fr" | "en" | "de";
export type CefrLevel = "A2" | "B1" | "B2" | "C1";
export type Contract = "permanent" | "fixed" | "seasonal";

export type OfferSource =
  /** Offre transmise directement par un employeur partenaire. */
  | { type: "partner" }
  /** Offre récupérée d'un site public (EURES, Job Bank…) : on renvoie vers l'annonce d'origine. */
  | { type: "aggregated"; name: string; url: string };

export type Offer = {
  id: string;
  /** Offre d'exemple : affichée avec un avertissement, à remplacer par de vraies offres. */
  demo?: boolean;
  title: Localized;
  employer: { name: Localized; verified: boolean };
  country: CountryCode;
  city: string;
  sector: Sector;
  contract: Contract;
  /** null : salaire non communiqué (fréquent pour les offres importées). */
  salary: {
    min: number;
    max: number;
    currency: "CAD" | "EUR" | "CHF" | "USD";
    period: "year" | "month" | "hour";
  } | null;
  visa: VisaId;
  sponsorship: boolean;
  relocation: boolean;
  housing: boolean;
  experienceYears: number;
  languages: { lang: WorkLanguage; level: CefrLevel }[];
  summary: Localized;
  requirements: Localized<string[]>;
  postedAt: string;
  source: OfferSource;
};

const partner = { type: "partner" } as const;

// ⚠️ OFFRES D'EXEMPLE — à remplacer par les offres des employeurs partenaires avant la mise en ligne.
export const OFFERS: Offer[] = [
  // ───────────── Canada
  {
    id: "infirmier-clinicien-quebec",
    demo: true,
    title: { fr: "Infirmier(ère) clinicien(ne)", en: "Clinical nurse" },
    employer: {
      name: { fr: "Établissement de santé (exemple)", en: "Healthcare facility (example)" },
      verified: false,
    },
    country: "ca",
    city: "Québec, QC",
    sector: "health",
    contract: "permanent",
    salary: { min: 65000, max: 90000, currency: "CAD", period: "year" },
    visa: "ca-lmia",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 2,
    languages: [{ lang: "fr", level: "B2" }],
    summary: {
      fr: "Soins aux patients en médecine-chirurgie au sein d'une équipe multidisciplinaire. Accompagnement pour l'inscription à l'ordre professionnel.",
      en: "Patient care in a medical-surgical unit within a multidisciplinary team. Support with professional licensing.",
    },
    requirements: {
      fr: [
        "Diplôme d'État d'infirmier ou équivalent",
        "2 ans d'expérience en milieu hospitalier",
        "Français courant (B2 minimum)",
      ],
      en: [
        "Nursing degree or equivalent",
        "2 years of hospital experience",
        "Fluent French (B2 minimum)",
      ],
    },
    postedAt: "2026-12-02",
    source: partner,
  },
  {
    id: "soudeur-edmonton",
    demo: true,
    title: { fr: "Soudeur(se) certifié(e)", en: "Certified welder" },
    employer: {
      name: {
        fr: "Entreprise de fabrication métallique (exemple)",
        en: "Metal fabrication company (example)",
      },
      verified: false,
    },
    country: "ca",
    city: "Edmonton, AB",
    sector: "construction",
    contract: "permanent",
    salary: { min: 32, max: 42, currency: "CAD", period: "hour" },
    visa: "ca-lmia",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 3,
    languages: [{ lang: "en", level: "B1" }],
    summary: {
      fr: "Soudage MIG/TIG de structures en acier pour des projets industriels. Formation sécurité fournie à l'arrivée.",
      en: "MIG/TIG welding of steel structures for industrial projects. Safety training provided on arrival.",
    },
    requirements: {
      fr: ["3 ans d'expérience en soudage", "Lecture de plans", "Anglais intermédiaire (B1)"],
      en: ["3 years of welding experience", "Blueprint reading", "Intermediate English (B1)"],
    },
    postedAt: "2026-11-28",
    source: partner,
  },
  {
    id: "developpeur-fullstack-moncton",
    demo: true,
    title: { fr: "Développeur(se) full-stack", en: "Full-stack developer" },
    employer: {
      name: { fr: "Éditeur de logiciels (exemple)", en: "Software company (example)" },
      verified: false,
    },
    country: "ca",
    city: "Moncton, NB",
    sector: "tech",
    contract: "permanent",
    salary: { min: 75000, max: 95000, currency: "CAD", period: "year" },
    visa: "ca-francophone",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 3,
    languages: [
      { lang: "fr", level: "B2" },
      { lang: "en", level: "B1" },
    ],
    summary: {
      fr: "Développement d'applications web (React, Node.js) pour une clientèle bilingue. Télétravail partiel possible après l'arrivée.",
      en: "Building web applications (React, Node.js) for a bilingual customer base. Partial remote work possible after arrival.",
    },
    requirements: {
      fr: [
        "3 ans d'expérience React / Node.js",
        "Français courant, anglais professionnel",
        "Diplôme en informatique ou équivalent",
      ],
      en: [
        "3 years of React / Node.js experience",
        "Fluent French, professional English",
        "Computer science degree or equivalent",
      ],
    },
    postedAt: "2026-12-04",
    source: partner,
  },
  {
    id: "chauffeur-poids-lourd-winnipeg",
    demo: true,
    title: { fr: "Chauffeur(se) poids lourd longue distance", en: "Long-haul truck driver" },
    employer: {
      name: { fr: "Transporteur routier (exemple)", en: "Trucking company (example)" },
      verified: false,
    },
    country: "ca",
    city: "Winnipeg, MB",
    sector: "transport",
    contract: "permanent",
    salary: { min: 28, max: 34, currency: "CAD", period: "hour" },
    visa: "ca-lmia",
    sponsorship: true,
    relocation: false,
    housing: false,
    experienceYears: 2,
    languages: [{ lang: "en", level: "B1" }],
    summary: {
      fr: "Transport de marchandises entre le Manitoba et l'Ontario. Formation à la conduite hivernale et passage du permis local pris en charge.",
      en: "Freight transport between Manitoba and Ontario. Winter driving training and local licence conversion covered.",
    },
    requirements: {
      fr: [
        "Permis poids lourd (C/CE) valide",
        "2 ans d'expérience longue distance",
        "Anglais intermédiaire",
      ],
      en: [
        "Valid heavy goods vehicle licence",
        "2 years of long-haul experience",
        "Intermediate English",
      ],
    },
    postedAt: "2026-11-25",
    source: partner,
  },
  {
    id: "cuisinier-whistler",
    demo: true,
    title: { fr: "Cuisinier(ère) — saison d'hiver", en: "Line cook — winter season" },
    employer: {
      name: { fr: "Station de ski (exemple)", en: "Ski resort (example)" },
      verified: false,
    },
    country: "ca",
    city: "Whistler, BC",
    sector: "hospitality",
    contract: "seasonal",
    salary: { min: 21, max: 25, currency: "CAD", period: "hour" },
    visa: "ca-iec",
    sponsorship: false,
    relocation: false,
    housing: true,
    experienceYears: 1,
    languages: [{ lang: "en", level: "B1" }],
    summary: {
      fr: "Poste en cuisine dans un restaurant de station. Logement employé disponible. Réservé aux titulaires d'un PVT / permis ouvert.",
      en: "Kitchen role in a resort restaurant. Staff housing available. For holders of a working holiday / open work permit.",
    },
    requirements: {
      fr: [
        "Permis de travail ouvert (PVT) ou éligibilité EIC",
        "1 an d'expérience en cuisine",
        "Anglais intermédiaire",
      ],
      en: [
        "Open work permit (IEC) or IEC eligibility",
        "1 year of kitchen experience",
        "Intermediate English",
      ],
    },
    postedAt: "2026-11-20",
    source: partner,
  },

  // ───────────── France
  {
    id: "ingenieur-data-paris",
    demo: true,
    title: { fr: "Ingénieur(e) data", en: "Data engineer" },
    employer: {
      name: { fr: "Scale-up fintech (exemple)", en: "Fintech scale-up (example)" },
      verified: false,
    },
    country: "fr",
    city: "Paris",
    sector: "tech",
    contract: "permanent",
    salary: { min: 55000, max: 70000, currency: "EUR", period: "year" },
    visa: "fr-talent",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 3,
    languages: [
      { lang: "en", level: "B2" },
      { lang: "fr", level: "B1" },
    ],
    summary: {
      fr: "Conception de pipelines de données (Python, Spark, cloud) au sein d'une équipe internationale. Démarches titre « Talent » prises en charge.",
      en: 'Designing data pipelines (Python, Spark, cloud) in an international team. "Talent" permit procedure covered.',
    },
    requirements: {
      fr: [
        "Master ou équivalent",
        "3 ans d'expérience en data engineering",
        "Anglais B2, français B1",
      ],
      en: [
        "Master's degree or equivalent",
        "3 years of data engineering experience",
        "English B2, French B1",
      ],
    },
    postedAt: "2026-12-03",
    source: partner,
  },
  {
    id: "aide-soignant-lyon",
    demo: true,
    title: { fr: "Aide-soignant(e)", en: "Care assistant" },
    employer: {
      name: { fr: "Groupe d'EHPAD (exemple)", en: "Care home group (example)" },
      verified: false,
    },
    country: "fr",
    city: "Lyon",
    sector: "health",
    contract: "permanent",
    salary: { min: 24000, max: 28000, currency: "EUR", period: "year" },
    visa: "fr-salarie",
    sponsorship: true,
    relocation: false,
    housing: true,
    experienceYears: 1,
    languages: [{ lang: "fr", level: "B2" }],
    summary: {
      fr: "Accompagnement des résidents dans les gestes du quotidien. Métier en tension : procédure d'autorisation de travail facilitée.",
      en: "Supporting residents with daily activities. Shortage occupation: faster work authorisation procedure.",
    },
    requirements: {
      fr: ["Diplôme d'aide-soignant ou équivalent", "1 an d'expérience", "Français B2"],
      en: ["Care assistant diploma or equivalent", "1 year of experience", "French B2"],
    },
    postedAt: "2026-11-30",
    source: partner,
  },
  {
    id: "couvreur-bordeaux",
    demo: true,
    title: { fr: "Couvreur(se) zingueur(se)", en: "Roofer" },
    employer: {
      name: { fr: "Entreprise du bâtiment (exemple)", en: "Construction company (example)" },
      verified: false,
    },
    country: "fr",
    city: "Bordeaux",
    sector: "construction",
    contract: "permanent",
    salary: { min: 26000, max: 32000, currency: "EUR", period: "year" },
    visa: "fr-salarie",
    sponsorship: true,
    relocation: false,
    housing: false,
    experienceYears: 2,
    languages: [{ lang: "fr", level: "B1" }],
    summary: {
      fr: "Pose et rénovation de toitures (tuiles, ardoise, zinc) sur chantiers résidentiels.",
      en: "Installing and renovating roofs (tiles, slate, zinc) on residential sites.",
    },
    requirements: {
      fr: ["2 ans d'expérience en couverture", "Travail en hauteur", "Français B1"],
      en: ["2 years of roofing experience", "Working at height", "French B1"],
    },
    postedAt: "2026-11-22",
    source: partner,
  },
  {
    id: "chef-de-rang-nice",
    demo: true,
    title: { fr: "Chef de rang — saison", en: "Head waiter — seasonal" },
    employer: {
      name: { fr: "Hôtel 4 étoiles (exemple)", en: "4-star hotel (example)" },
      verified: false,
    },
    country: "fr",
    city: "Nice",
    sector: "hospitality",
    contract: "seasonal",
    salary: { min: 2000, max: 2300, currency: "EUR", period: "month" },
    visa: "fr-salarie",
    sponsorship: true,
    relocation: false,
    housing: true,
    experienceYears: 2,
    languages: [
      { lang: "fr", level: "B1" },
      { lang: "en", level: "B1" },
    ],
    summary: {
      fr: "Service en salle dans le restaurant de l'hôtel d'avril à octobre. Logé, nourri.",
      en: "Restaurant service at the hotel from April to October. Board and lodging included.",
    },
    requirements: {
      fr: ["2 ans d'expérience en restauration", "Français et anglais B1"],
      en: ["2 years of restaurant experience", "French and English B1"],
    },
    postedAt: "2026-12-01",
    source: partner,
  },

  // ───────────── Belgique
  {
    id: "infirmier-bruxelles",
    demo: true,
    title: { fr: "Infirmier(ère) en soins intensifs", en: "Intensive care nurse" },
    employer: {
      name: { fr: "Hôpital universitaire (exemple)", en: "University hospital (example)" },
      verified: false,
    },
    country: "be",
    city: "Bruxelles",
    sector: "health",
    contract: "permanent",
    salary: { min: 3000, max: 3800, currency: "EUR", period: "month" },
    visa: "be-single",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 2,
    languages: [{ lang: "fr", level: "B2" }],
    summary: {
      fr: "Prise en charge de patients en soins intensifs. Accompagnement pour l'obtention du visa et de l'agrément de pratique.",
      en: "Caring for intensive care patients. Support with obtaining the licence to practise.",
    },
    requirements: {
      fr: [
        "Diplôme d'infirmier",
        "2 ans d'expérience, idéalement en soins critiques",
        "Français B2",
      ],
      en: ["Nursing degree", "2 years of experience, ideally in critical care", "French B2"],
    },
    postedAt: "2026-11-27",
    source: partner,
  },
  {
    id: "ingenieur-logiciel-gand",
    demo: true,
    title: { fr: "Ingénieur(e) logiciel backend", en: "Backend software engineer" },
    employer: {
      name: { fr: "Entreprise logistique (exemple)", en: "Logistics company (example)" },
      verified: false,
    },
    country: "be",
    city: "Gand",
    sector: "tech",
    contract: "permanent",
    salary: { min: 55000, max: 70000, currency: "EUR", period: "year" },
    visa: "eu-bluecard",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 4,
    languages: [{ lang: "en", level: "C1" }],
    summary: {
      fr: "Développement de services backend (Java/Kotlin) pour une plateforme logistique européenne. Équipe anglophone.",
      en: "Building backend services (Java/Kotlin) for a European logistics platform. English-speaking team.",
    },
    requirements: {
      fr: ["Diplôme d'ingénieur ou master", "4 ans d'expérience backend", "Anglais C1"],
      en: ["Engineering or master's degree", "4 years of backend experience", "English C1"],
    },
    postedAt: "2026-11-18",
    source: partner,
  },

  // ───────────── Suisse
  {
    id: "ingenieur-automatisation-lausanne",
    demo: true,
    title: { fr: "Ingénieur(e) en automatisation", en: "Automation engineer" },
    employer: {
      name: { fr: "Industriel medtech (exemple)", en: "Medtech manufacturer (example)" },
      verified: false,
    },
    country: "ch",
    city: "Lausanne",
    sector: "engineering",
    contract: "permanent",
    salary: { min: 95000, max: 120000, currency: "CHF", period: "year" },
    visa: "ch-permit",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 5,
    languages: [
      { lang: "fr", level: "C1" },
      { lang: "en", level: "B2" },
    ],
    summary: {
      fr: "Conception et mise en service de lignes de production automatisées (PLC, robotique) en environnement réglementé.",
      en: "Designing and commissioning automated production lines (PLC, robotics) in a regulated environment.",
    },
    requirements: {
      fr: [
        "Diplôme d'ingénieur",
        "5 ans d'expérience en automatisation",
        "Français C1, anglais B2",
      ],
      en: ["Engineering degree", "5 years of automation experience", "French C1, English B2"],
    },
    postedAt: "2026-11-29",
    source: partner,
  },
  {
    id: "developpeur-backend-zurich",
    demo: true,
    title: { fr: "Développeur(se) backend senior", en: "Senior backend developer" },
    employer: {
      name: { fr: "Assureur (exemple)", en: "Insurance company (example)" },
      verified: false,
    },
    country: "ch",
    city: "Zurich",
    sector: "tech",
    contract: "permanent",
    salary: { min: 110000, max: 135000, currency: "CHF", period: "year" },
    visa: "ch-permit",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 6,
    languages: [{ lang: "en", level: "C1" }],
    summary: {
      fr: "Modernisation de systèmes critiques (Java, Kubernetes). Équipe internationale anglophone.",
      en: "Modernising critical systems (Java, Kubernetes). International English-speaking team.",
    },
    requirements: {
      fr: ["6 ans d'expérience backend", "Expérience cloud / Kubernetes", "Anglais C1"],
      en: ["6 years of backend experience", "Cloud / Kubernetes experience", "English C1"],
    },
    postedAt: "2026-12-05",
    source: partner,
  },

  // ───────────── Allemagne
  {
    id: "infirmier-berlin",
    demo: true,
    title: { fr: "Infirmier(ère)", en: "Registered nurse" },
    employer: {
      name: { fr: "Groupe hospitalier (exemple)", en: "Hospital group (example)" },
      verified: false,
    },
    country: "de",
    city: "Berlin",
    sector: "health",
    contract: "permanent",
    salary: { min: 3200, max: 3900, currency: "EUR", period: "month" },
    visa: "de-skilled",
    sponsorship: true,
    relocation: true,
    housing: true,
    experienceYears: 1,
    languages: [{ lang: "de", level: "B2" }],
    summary: {
      fr: "Soins en service de médecine. Cours d'allemand, reconnaissance du diplôme et logement de transition pris en charge.",
      en: "Care on a medical ward. German lessons, qualification recognition and transitional housing covered.",
    },
    requirements: {
      fr: [
        "Diplôme d'infirmier",
        "Allemand B2 (ou B1 avec engagement de formation)",
        "1 an d'expérience",
      ],
      en: [
        "Nursing degree",
        "German B2 (or B1 with a training commitment)",
        "1 year of experience",
      ],
    },
    postedAt: "2026-11-26",
    source: partner,
  },
  {
    id: "electricien-munich",
    demo: true,
    title: { fr: "Électricien(ne) du bâtiment", en: "Building electrician" },
    employer: {
      name: {
        fr: "Entreprise d'installation électrique (exemple)",
        en: "Electrical contractor (example)",
      },
      verified: false,
    },
    country: "de",
    city: "Munich",
    sector: "construction",
    contract: "permanent",
    salary: { min: 3300, max: 4000, currency: "EUR", period: "month" },
    visa: "de-skilled",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 3,
    languages: [{ lang: "de", level: "B1" }],
    summary: {
      fr: "Installations électriques en résidentiel et tertiaire. Accompagnement pour la reconnaissance de la qualification.",
      en: "Residential and commercial electrical installations. Support with qualification recognition.",
    },
    requirements: {
      fr: ["Formation professionnelle d'électricien", "3 ans d'expérience", "Allemand B1"],
      en: ["Vocational training as an electrician", "3 years of experience", "German B1"],
    },
    postedAt: "2026-11-19",
    source: partner,
  },
  {
    id: "ingenieur-cloud-hambourg",
    demo: true,
    title: { fr: "Ingénieur(e) cloud / DevOps", en: "Cloud / DevOps engineer" },
    employer: {
      name: { fr: "Plateforme e-commerce (exemple)", en: "E-commerce platform (example)" },
      verified: false,
    },
    country: "de",
    city: "Hambourg",
    sector: "tech",
    contract: "permanent",
    salary: { min: 65000, max: 80000, currency: "EUR", period: "year" },
    visa: "eu-bluecard",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 4,
    languages: [{ lang: "en", level: "C1" }],
    summary: {
      fr: "Infrastructure cloud (AWS, Terraform) d'une plateforme à fort trafic. Équipe anglophone, carte bleue européenne prise en charge.",
      en: "Cloud infrastructure (AWS, Terraform) for a high-traffic platform. English-speaking team, EU Blue Card covered.",
    },
    requirements: {
      fr: ["Diplôme universitaire", "4 ans d'expérience DevOps", "Anglais C1"],
      en: ["University degree", "4 years of DevOps experience", "English C1"],
    },
    postedAt: "2026-12-04",
    source: partner,
  },

  // ───────────── États-Unis
  {
    id: "software-engineer-austin",
    demo: true,
    title: { fr: "Ingénieur(e) logiciel", en: "Software engineer" },
    employer: {
      name: { fr: "Éditeur SaaS (exemple)", en: "SaaS company (example)" },
      verified: false,
    },
    country: "us",
    city: "Austin, TX",
    sector: "tech",
    contract: "permanent",
    salary: { min: 120000, max: 150000, currency: "USD", period: "year" },
    visa: "us-h1b",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 4,
    languages: [{ lang: "en", level: "C1" }],
    summary: {
      fr: "Développement produit (TypeScript, Go). Parrainage H-1B proposé sous réserve du tirage au sort.",
      en: "Product development (TypeScript, Go). H-1B sponsorship offered, subject to the lottery.",
    },
    requirements: {
      fr: ["Diplôme universitaire en informatique", "4 ans d'expérience", "Anglais C1"],
      en: ["Bachelor's degree in computer science", "4 years of experience", "English C1"],
    },
    postedAt: "2026-11-24",
    source: partner,
  },
  {
    id: "registered-nurse-houston",
    demo: true,
    title: { fr: "Infirmier(ère) diplômé(e) d'État (RN)", en: "Registered nurse (RN)" },
    employer: {
      name: { fr: "Réseau hospitalier (exemple)", en: "Hospital network (example)" },
      verified: false,
    },
    country: "us",
    city: "Houston, TX",
    sector: "health",
    contract: "permanent",
    salary: { min: 75000, max: 92000, currency: "USD", period: "year" },
    visa: "us-eb3",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 2,
    languages: [{ lang: "en", level: "B2" }],
    summary: {
      fr: "Recrutement international avec parrainage de carte verte EB-3. Préparation au NCLEX accompagnée.",
      en: "International hiring with EB-3 green card sponsorship. NCLEX preparation supported.",
    },
    requirements: {
      fr: ["Diplôme d'infirmier", "NCLEX-RN (ou en préparation)", "Anglais B2 (test IELTS/OET)"],
      en: ["Nursing degree", "NCLEX-RN (or preparing)", "English B2 (IELTS/OET test)"],
    },
    postedAt: "2026-11-21",
    source: partner,
  },
  {
    id: "lodge-staff-colorado",
    demo: true,
    title: { fr: "Employé(e) d'hôtellerie — saison", en: "Lodge staff — seasonal" },
    employer: {
      name: { fr: "Station de montagne (exemple)", en: "Mountain resort (example)" },
      verified: false,
    },
    country: "us",
    city: "Colorado",
    sector: "hospitality",
    contract: "seasonal",
    salary: { min: 18, max: 21, currency: "USD", period: "hour" },
    visa: "us-h2b",
    sponsorship: true,
    relocation: false,
    housing: true,
    experienceYears: 1,
    languages: [{ lang: "en", level: "A2" }],
    summary: {
      fr: "Entretien des chambres et accueil pour la saison d'hiver. Logement employé fourni.",
      en: "Housekeeping and guest services for the winter season. Staff housing provided.",
    },
    requirements: {
      fr: ["1 saison d'expérience en hôtellerie", "Anglais de base (A2)"],
      en: ["1 season of hospitality experience", "Basic English (A2)"],
    },
    postedAt: "2026-11-17",
    source: partner,
  },
  {
    id: "mechanical-engineer-detroit",
    demo: true,
    title: { fr: "Ingénieur(e) mécanique", en: "Mechanical engineer" },
    employer: {
      name: { fr: "Équipementier automobile (exemple)", en: "Automotive supplier (example)" },
      verified: false,
    },
    country: "us",
    city: "Detroit, MI",
    sector: "engineering",
    contract: "permanent",
    salary: { min: 85000, max: 105000, currency: "USD", period: "year" },
    visa: "us-tn",
    sponsorship: true,
    relocation: true,
    housing: false,
    experienceYears: 3,
    languages: [{ lang: "en", level: "C1" }],
    summary: {
      fr: "Conception de composants pour véhicules électriques. Poste ouvert aux citoyens canadiens et mexicains (statut TN).",
      en: "Designing components for electric vehicles. Open to Canadian and Mexican citizens (TN status).",
    },
    requirements: {
      fr: [
        "Diplôme d'ingénieur en mécanique",
        "Citoyenneté canadienne ou mexicaine",
        "3 ans d'expérience CAO",
      ],
      en: [
        "Mechanical engineering degree",
        "Canadian or Mexican citizenship",
        "3 years of CAD experience",
      ],
    },
    postedAt: "2026-12-06",
    source: partner,
  },
];

export function findOffer(id: string): Offer | undefined {
  return OFFERS.find((o) => o.id === id);
}

export function offersByCountry(code: CountryCode): Offer[] {
  return OFFERS.filter((o) => o.country === code);
}

/** Offres triées de la plus récente à la plus ancienne. */
export function latestOffers(limit?: number): Offer[] {
  const sorted = [...OFFERS].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  return limit ? sorted.slice(0, limit) : sorted;
}
