// Contenu des pages légales (FR/EN). Mise en forme minimale : **gras** et [texte](url).
// Toute modification engage juridiquement : faire relire les deux versions.
import type { Lang } from "@/lib/i18n";

export type LegalSection = { title: string; blocks: (string | string[])[] };
export type LegalDoc = { metaTitle: string; title: string; updated: string; sections: LegalSection[] };
export type LegalPageId = "terms" | "privacy" | "notice";

const MAIL = "[hello@expatboost.com](mailto:hello@expatboost.com)";

export const LEGAL: Record<LegalPageId, Record<Lang, LegalDoc>> = {
  terms: {
    fr: {
      metaTitle: "Conditions générales d'utilisation — Expat Boost",
      title: "Conditions générales d'utilisation",
      updated: "Dernière mise à jour : décembre 2026",
      sections: [
        {
          title: "1. Objet",
          blocks: [
            "Les présentes conditions générales d'utilisation (CGU) ont pour objet de définir les modalités d'accès et d'utilisation du site **expatboost.com** et des services proposés par Expat Boost. En accédant au site, l'utilisateur accepte sans réserve les présentes CGU.",
          ],
        },
        {
          title: "2. Description des services",
          blocks: [
            "Expat Boost propose les services suivants :",
            [
              "**Offres d'emploi à l'étranger :** publication d'offres d'employeurs partenaires et d'offres issues de sites d'emploi tiers, en Europe et en Amérique du Nord. La consultation des offres et le dépôt de candidatures sont **gratuits pour les candidats**.",
              "**Compte candidat :** espace personnel permettant de compléter son profil, de postuler aux offres partenaires et de suivre ses candidatures.",
              "**Évaluation gratuite d'admissibilité :** analyse du profil du candidat au regard des programmes d'immigration canadiens, fournie exclusivement par email sous 24 à 72 heures ouvrées.",
              "**Consultation individuelle payante (facultative) :** rendez-vous de 60 minutes en visioconférence avec un conseiller, au tarif de 150 $ CAD, destiné à définir une stratégie migratoire personnalisée.",
              "**Informations générales :** guides pays et contenus éditoriaux sur les visas de travail et les programmes d'immigration.",
            ],
          ],
        },
        {
          title: "3. Accès au site et compte candidat",
          blocks: [
            "L'accès au site est gratuit et ouvert à tout utilisateur disposant d'une connexion Internet. Expat Boost se réserve le droit de suspendre, modifier ou interrompre l'accès au site à tout moment, notamment pour des raisons de maintenance, sans que cela ne puisse engager sa responsabilité.",
            "La création d'un compte candidat nécessite une adresse email valide et un mot de passe. L'utilisateur est responsable de la confidentialité de ses identifiants et de toute activité réalisée depuis son compte. Il peut demander la suppression de son compte à tout moment en écrivant à " +
              MAIL +
              ".",
            "Les services de conseil en immigration sont destinés à des candidats résidant **hors du Canada** au moment de la demande.",
          ],
        },
        {
          title: "4. Offres d'emploi et candidatures",
          blocks: [
            "Expat Boost n'est pas l'employeur. Les offres sont publiées sur la base des informations transmises par les employeurs partenaires ou reprises de sites d'emploi tiers ; Expat Boost s'efforce de les vérifier mais ne garantit ni leur exactitude, ni leur disponibilité, ni l'issue d'une candidature.",
            "Pour une offre d'un employeur partenaire, la candidature (profil, message et CV) est transmise à l'employeur concerné. Pour une offre issue d'un site tiers, le candidat postule directement sur le site d'origine, selon les conditions de ce dernier.",
            "Expat Boost ne demande **aucun frais** aux candidats pour accéder aux offres, postuler ou être mis en relation avec un employeur. Toute demande de paiement en échange d'un emploi doit nous être signalée.",
            "Les offres marquées « exemple » sont fictives et servent uniquement à illustrer le fonctionnement du site.",
          ],
        },
        {
          title: "5. Nature des conseils fournis",
          blocks: [
            "Les évaluations et consultations fournies par Expat Boost constituent des avis professionnels à caractère informatif et stratégique. Ils ne constituent pas un avis juridique au sens du droit applicable et ne sauraient se substituer à une procédure formelle devant les autorités compétentes (notamment IRCC, MIFI et les autorités d'immigration des pays concernés).",
            "Les décisions finales en matière de visa et d'immigration appartiennent exclusivement aux autorités compétentes. Expat Boost ne garantit pas l'issue favorable d'une demande.",
          ],
        },
        {
          title: "6. Obligations de l'utilisateur",
          blocks: [
            "L'utilisateur s'engage à :",
            [
              "Fournir des informations exactes, complètes et sincères lors de la soumission de tout formulaire ou candidature.",
              "Ne déposer que des documents (CV, lettres) dont il est l'auteur ou qu'il est autorisé à transmettre.",
              "Ne pas utiliser le site à des fins frauduleuses, illicites ou contraires à l'ordre public.",
              "Ne pas tenter d'accéder sans autorisation aux systèmes ou données du site.",
              "Respecter la propriété intellectuelle d'Expat Boost.",
            ],
            "Expat Boost se réserve le droit de refuser ou d'interrompre un service, ou de supprimer un compte, en cas de manquement à ces obligations.",
          ],
        },
        {
          title: "7. Tarifs et paiement",
          blocks: [
            "La consultation des offres, la candidature et l'évaluation d'admissibilité sont proposées sans frais. Seule la consultation individuelle, facultative, est facturée **150 $ CAD**. Les modalités de paiement sont communiquées par email après confirmation du rendez-vous. Aucun paiement n'est collecté directement via le site.",
          ],
        },
        {
          title: "8. Responsabilité",
          blocks: [
            "Expat Boost s'engage à fournir ses services avec le soin et la diligence professionnelle appropriés. Sa responsabilité ne saurait être engagée en cas de refus d'une demande de visa ou d'immigration par les autorités, de décision d'un employeur, de modification réglementaire postérieure à la consultation, ou de fourniture d'informations inexactes par l'utilisateur.",
          ],
        },
        {
          title: "9. Modification des CGU",
          blocks: [
            "Expat Boost se réserve le droit de modifier les présentes CGU à tout moment. Les utilisateurs sont invités à les consulter régulièrement. La date de dernière mise à jour figure en haut de cette page.",
          ],
        },
        {
          title: "10. Droit applicable et juridiction",
          blocks: [
            "Les présentes CGU sont régies par le droit français. Tout litige relatif à leur interprétation ou à leur exécution sera soumis aux tribunaux compétents, après tentative de résolution amiable. La version française des présentes CGU fait foi.",
          ],
        },
      ],
    },
    en: {
      metaTitle: "Terms of use — Expat Boost",
      title: "Terms of use",
      updated: "Last updated: December 2026",
      sections: [
        {
          title: "1. Purpose",
          blocks: [
            "These terms of use set out the conditions for accessing and using the **expatboost.com** website and the services offered by Expat Boost. By accessing the website, the user accepts these terms without reservation.",
          ],
        },
        {
          title: "2. Services",
          blocks: [
            "Expat Boost offers the following services:",
            [
              "**Jobs abroad:** publication of job offers from partner employers and offers sourced from third-party job sites, in Europe and North America. Browsing offers and applying are **free for candidates**.",
              "**Candidate account:** a personal space to complete your profile, apply for partner offers and track your applications.",
              "**Free eligibility assessment:** an analysis of the candidate's profile against Canadian immigration programs, provided by email only within 24 to 72 business hours.",
              "**Paid one-to-one consultation (optional):** a 60-minute video call with a consultant, at a fee of CAD 150, to define a personalised immigration strategy.",
              "**General information:** country guides and editorial content on work visas and immigration programs.",
            ],
          ],
        },
        {
          title: "3. Access to the website and candidate account",
          blocks: [
            "Access to the website is free and open to any user with an Internet connection. Expat Boost may suspend, modify or interrupt access to the website at any time, in particular for maintenance, without incurring any liability.",
            "Creating a candidate account requires a valid email address and a password. Users are responsible for keeping their credentials confidential and for any activity carried out from their account. They may request the deletion of their account at any time by writing to " +
              MAIL +
              ".",
            "Immigration consulting services are intended for applicants living **outside Canada** at the time of the request.",
          ],
        },
        {
          title: "4. Job offers and applications",
          blocks: [
            "Expat Boost is not the employer. Offers are published based on information provided by partner employers or sourced from third-party job sites; Expat Boost endeavours to check them but does not guarantee their accuracy, availability or the outcome of any application.",
            "For an offer from a partner employer, the application (profile, message and CV) is forwarded to the employer concerned. For an offer from a third-party site, the candidate applies directly on the original site, under that site's terms.",
            "Expat Boost charges candidates **no fees** to access offers, apply or be put in touch with an employer. Any request for payment in exchange for a job should be reported to us.",
            "Offers marked “example” are fictitious and only illustrate how the website works.",
          ],
        },
        {
          title: "5. Nature of the advice provided",
          blocks: [
            "Assessments and consultations provided by Expat Boost are professional opinions of an informative and strategic nature. They do not constitute legal advice under applicable law and cannot replace a formal procedure before the competent authorities (including IRCC, MIFI and the immigration authorities of the countries concerned).",
            "Final decisions on visas and immigration rest solely with the competent authorities. Expat Boost does not guarantee a favourable outcome for any application.",
          ],
        },
        {
          title: "6. User obligations",
          blocks: [
            "The user agrees to:",
            [
              "Provide accurate, complete and truthful information when submitting any form or application.",
              "Only upload documents (CVs, letters) that they authored or are authorised to share.",
              "Not use the website for fraudulent, unlawful purposes or purposes contrary to public order.",
              "Not attempt to gain unauthorised access to the website's systems or data.",
              "Respect Expat Boost's intellectual property.",
            ],
            "Expat Boost may refuse or interrupt a service, or delete an account, if these obligations are breached.",
          ],
        },
        {
          title: "7. Fees and payment",
          blocks: [
            "Browsing offers, applying and the eligibility assessment are free of charge. Only the optional one-to-one consultation is charged, at **CAD 150**. Payment details are sent by email after the appointment is confirmed. No payment is collected directly through the website.",
          ],
        },
        {
          title: "8. Liability",
          blocks: [
            "Expat Boost undertakes to provide its services with appropriate professional care and diligence. It cannot be held liable for a refusal of a visa or immigration application by the authorities, an employer's decision, regulatory changes after the consultation, or inaccurate information provided by the user.",
          ],
        },
        {
          title: "9. Changes to these terms",
          blocks: [
            "Expat Boost may amend these terms at any time. Users are invited to review them regularly. The date of the last update appears at the top of this page.",
          ],
        },
        {
          title: "10. Governing law and jurisdiction",
          blocks: [
            "These terms are governed by French law. Any dispute relating to their interpretation or performance will be submitted to the competent courts, after an attempt at amicable resolution. The French version of these terms prevails.",
          ],
        },
      ],
    },
  },
  privacy: {
    fr: {
      metaTitle: "Politique de confidentialité — Expat Boost",
      title: "Politique de confidentialité",
      updated: "Dernière mise à jour : décembre 2026",
      sections: [
        {
          title: "1. Responsable du traitement",
          blocks: [
            `Le responsable du traitement de vos données personnelles est **Expat Boost**, joignable à l'adresse ${MAIL}.`,
          ],
        },
        {
          title: "2. Données collectées",
          blocks: [
            "Nous collectons les données suivantes, uniquement lorsque vous les fournissez volontairement :",
            [
              "**Compte candidat :** adresse email, mot de passe (stocké sous forme chiffrée, jamais lisible par nous), prénom, nom, et les informations de profil que vous choisissez de renseigner (pays de résidence, nationalité, métier, expérience, langues, pays visés, autorisation de travail).",
              "**Candidatures :** offre concernée, message de motivation et CV (PDF ou Word).",
              "**Formulaire de contact :** prénom, nom, email, pays de résidence, nationalité, objet, message.",
              "**Formulaire d'évaluation :** informations d'identité, situation familiale, parcours académique, compétences linguistiques, expérience professionnelle, liens avec le Canada, projet migratoire.",
              "**Formulaire de consultation :** nom complet, adresse email, date et créneau choisi.",
            ],
            "Nous n'utilisons aucun cookie de traçage ni identifiant publicitaire. Lorsque vous êtes connecté, un jeton de session est conservé dans votre navigateur ; il est strictement nécessaire au fonctionnement de votre compte.",
          ],
        },
        {
          title: "3. Finalités et base légale",
          blocks: [
            [
              "**Gérer votre compte candidat** — base légale : exécution du contrat (CGU).",
              "**Transmettre votre candidature à l'employeur de l'offre choisie** — base légale : exécution de mesures précontractuelles prises à votre demande.",
              "**Répondre à vos demandes de contact** — base légale : exécution d'un contrat / intérêt légitime.",
              "**Analyser votre profil d'immigration et vous adresser une évaluation personnalisée** — base légale : consentement explicite recueilli via le formulaire.",
              "**Planifier et confirmer un rendez-vous de consultation** — base légale : exécution d'un contrat.",
              "**Vous adresser les emails de confirmation, de suivi et de réinitialisation de mot de passe** — base légale : exécution d'un contrat.",
            ],
          ],
        },
        {
          title: "4. Destinataires des données",
          blocks: [
            "Vos données sont accessibles aux seuls membres habilités de l'équipe Expat Boost. Lorsque vous postulez à une offre d'un employeur partenaire, votre candidature (profil, message et CV) est transmise à **cet employeur uniquement**. Pour une offre issue d'un site tiers, vous postulez directement sur ce site, et aucune donnée ne lui est transmise par nous.",
            "Vos données sont également traitées par les sous-traitants suivants, dans le strict cadre de la fourniture du service :",
            [
              "**Supabase** (base de données, authentification et stockage des CV) — stockage des comptes et des soumissions.",
              "**Resend** (service d'envoi d'emails transactionnels) — envoi des emails de confirmation et de notification.",
              "**Vercel** (hébergement du site et des fonctions serveur).",
            ],
            "Certains de ces prestataires peuvent traiter des données hors de l'Union européenne ; ces transferts sont encadrés par les clauses contractuelles types de la Commission européenne. Aucune donnée n'est vendue, louée ou partagée avec des tiers à des fins commerciales ou publicitaires.",
          ],
        },
        {
          title: "5. Durée de conservation",
          blocks: [
            "Les données de votre compte candidat, vos candidatures et vos CV sont conservés tant que votre compte est actif, puis supprimés **2 ans** après votre dernière activité, ou dès que vous demandez la suppression de votre compte.",
            "Les autres données sont conservées pendant la durée nécessaire au traitement de votre demande, puis archivées pour une durée maximale de **3 ans** à compter du dernier contact, conformément aux durées de prescription applicables.",
          ],
        },
        {
          title: "6. Vos droits",
          blocks: [
            "Conformément au RGPD, vous disposez des droits suivants :",
            [
              "Droit d'accès à vos données personnelles",
              "Droit de rectification (vous pouvez modifier votre profil depuis votre compte)",
              "Droit à l'effacement (« droit à l'oubli »)",
              "Droit à la limitation du traitement",
              "Droit à la portabilité",
              "Droit d'opposition",
              "Droit de retirer votre consentement à tout moment",
            ],
            `Pour exercer ces droits, contactez-nous à ${MAIL}. Vous pouvez également introduire une réclamation auprès de la CNIL ([cnil.fr](https://www.cnil.fr)).`,
          ],
        },
        {
          title: "7. Sécurité",
          blocks: [
            "Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données contre tout accès non autorisé, perte ou divulgation : connexions chiffrées (HTTPS/TLS), mots de passe chiffrés, accès restreint aux données via des politiques de contrôle d'accès (chaque candidat n'accède qu'à ses propres données ; seuls les membres habilités de l'équipe accèdent aux dossiers), et stockage privé des CV.",
          ],
        },
      ],
    },
    en: {
      metaTitle: "Privacy policy — Expat Boost",
      title: "Privacy policy",
      updated: "Last updated: December 2026",
      sections: [
        {
          title: "1. Data controller",
          blocks: [
            `The controller of your personal data is **Expat Boost**, which can be reached at ${MAIL}.`,
          ],
        },
        {
          title: "2. Data collected",
          blocks: [
            "We collect the following data, only when you provide it voluntarily:",
            [
              "**Candidate account:** email address, password (stored encrypted, never readable by us), first name, last name, and any profile information you choose to provide (country of residence, nationality, occupation, experience, languages, target countries, work authorisation).",
              "**Applications:** the offer concerned, a cover message and your CV (PDF or Word).",
              "**Contact form:** first name, last name, email, country of residence, nationality, subject, message.",
              "**Assessment form:** identity details, family situation, education, language skills, work experience, ties to Canada, immigration plans.",
              "**Consultation form:** full name, email address, chosen date and time slot.",
            ],
            "We do not use tracking cookies or advertising identifiers. When you are signed in, a session token is kept in your browser; it is strictly necessary for your account to work.",
          ],
        },
        {
          title: "3. Purposes and legal basis",
          blocks: [
            [
              "**Managing your candidate account** — legal basis: performance of a contract (terms of use).",
              "**Forwarding your application to the employer of the chosen offer** — legal basis: steps taken at your request prior to entering into a contract.",
              "**Answering your contact requests** — legal basis: performance of a contract / legitimate interest.",
              "**Analysing your immigration profile and sending you a personalised assessment** — legal basis: explicit consent given through the form.",
              "**Scheduling and confirming a consultation** — legal basis: performance of a contract.",
              "**Sending confirmation, follow-up and password reset emails** — legal basis: performance of a contract.",
            ],
          ],
        },
        {
          title: "4. Recipients",
          blocks: [
            "Your data is only accessible to authorised members of the Expat Boost team. When you apply for an offer from a partner employer, your application (profile, message and CV) is forwarded to **that employer only**. For an offer from a third-party site, you apply directly on that site and we do not send it any data.",
            "Your data is also processed by the following service providers, strictly to deliver the service:",
            [
              "**Supabase** (database, authentication and CV storage) — storage of accounts and submissions.",
              "**Resend** (transactional email service) — sending confirmation and notification emails.",
              "**Vercel** (hosting of the website and server functions).",
            ],
            "Some of these providers may process data outside the European Union; such transfers are governed by the European Commission's standard contractual clauses. No data is sold, rented or shared with third parties for commercial or advertising purposes.",
          ],
        },
        {
          title: "5. Retention period",
          blocks: [
            "Your candidate account data, applications and CVs are kept while your account is active, then deleted **2 years** after your last activity, or as soon as you ask us to delete your account.",
            "Other data is kept for as long as needed to process your request, then archived for a maximum of **3 years** from the last contact, in line with applicable limitation periods.",
          ],
        },
        {
          title: "6. Your rights",
          blocks: [
            "Under the GDPR, you have the following rights:",
            [
              "Right of access to your personal data",
              "Right to rectification (you can edit your profile from your account)",
              "Right to erasure (“right to be forgotten”)",
              "Right to restriction of processing",
              "Right to data portability",
              "Right to object",
              "Right to withdraw your consent at any time",
            ],
            `To exercise these rights, contact us at ${MAIL}. You may also lodge a complaint with the French data protection authority, the CNIL ([cnil.fr](https://www.cnil.fr)), or with the authority of your country.`,
          ],
        },
        {
          title: "7. Security",
          blocks: [
            "We implement appropriate technical and organisational measures to protect your data against unauthorised access, loss or disclosure: encrypted connections (HTTPS/TLS), encrypted passwords, restricted data access through access-control policies (each candidate can only access their own data; only authorised team members can access files), and private CV storage.",
          ],
        },
      ],
    },
  },
  notice: {
    fr: {
      metaTitle: "Mentions légales — Expat Boost",
      title: "Mentions légales",
      updated: "Dernière mise à jour : décembre 2026",
      sections: [
        {
          title: "1. Éditeur du site",
          blocks: [
            "Le site **expatboost.com** est édité par la société **Expat Boost**, opérant exclusivement en ligne.",
            `Adresse de contact : ${MAIL}`,
          ],
        },
        {
          title: "2. Directeur de la publication",
          blocks: ["Le directeur de la publication est **Laurent Trubert**."],
        },
        {
          title: "3. Hébergement",
          blocks: [
            "Le site est hébergé par **Vercel Inc.**, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — [vercel.com](https://vercel.com).",
            "Le nom de domaine **expatboost.com** est enregistré auprès de **Namecheap Inc.**, 4600 East Washington Street, Suite 305, Phoenix, AZ 85034, États-Unis — [namecheap.com](https://www.namecheap.com).",
          ],
        },
        {
          title: "4. Activité et cadre réglementaire",
          blocks: [
            "Expat Boost publie des offres d'emploi à l'étranger (Europe et Amérique du Nord) et met en relation des candidats avec des employeurs. Aucun frais n'est demandé aux candidats pour ce service.",
            "Expat Boost propose également des services de conseil et d'accompagnement en matière d'immigration canadienne : évaluation de profil, orientation vers les programmes d'immigration fédéraux et provinciaux, préparation de dossiers et suivi des démarches. Ces services constituent des conseils à caractère informatif et d'accompagnement ; ils ne remplacent pas les obligations légales propres à chaque demandeur ni les décisions souveraines des autorités d'immigration (IRCC, MIFI, AAPR et autorités des autres pays concernés).",
            "Expat Boost n'est pas un cabinet d'avocats et ne fournit pas de conseil juridique au sens du droit applicable.",
          ],
        },
        {
          title: "5. Propriété intellectuelle",
          blocks: [
            "L'ensemble des contenus présents sur ce site (textes, graphiques, logo, structure) est la propriété exclusive d'Expat Boost et est protégé par le droit d'auteur, à l'exception des offres d'emploi, qui restent la propriété de leurs auteurs. Toute reproduction, représentation ou diffusion, totale ou partielle, sans autorisation écrite préalable est strictement interdite.",
          ],
        },
        {
          title: "6. Limitation de responsabilité",
          blocks: [
            "Les informations publiées sur ce site ont un caractère général et indicatif. La réglementation en matière d'immigration et les offres d'emploi évoluent fréquemment ; Expat Boost s'efforce de maintenir les informations à jour mais ne saurait garantir l'exactitude, l'exhaustivité ou l'actualité de l'ensemble des contenus. Expat Boost décline toute responsabilité quant aux décisions prises par les utilisateurs sur la base des informations disponibles sur le site.",
          ],
        },
        {
          title: "7. Droit applicable",
          blocks: [
            "Les présentes mentions légales sont régies par le droit français. Tout litige relatif à l'utilisation du site sera soumis à la compétence des tribunaux compétents.",
          ],
        },
      ],
    },
    en: {
      metaTitle: "Legal notice — Expat Boost",
      title: "Legal notice",
      updated: "Last updated: December 2026",
      sections: [
        {
          title: "1. Publisher",
          blocks: [
            "The **expatboost.com** website is published by **Expat Boost**, operating exclusively online.",
            `Contact address: ${MAIL}`,
          ],
        },
        {
          title: "2. Publication director",
          blocks: ["The publication director is **Laurent Trubert**."],
        },
        {
          title: "3. Hosting",
          blocks: [
            "The website is hosted by **Vercel Inc.**, 440 N Barranca Ave #4133, Covina, CA 91723, United States — [vercel.com](https://vercel.com).",
            "The **expatboost.com** domain name is registered with **Namecheap Inc.**, 4600 East Washington Street, Suite 305, Phoenix, AZ 85034, United States — [namecheap.com](https://www.namecheap.com).",
          ],
        },
        {
          title: "4. Activity and regulatory framework",
          blocks: [
            "Expat Boost publishes job offers abroad (Europe and North America) and puts candidates in touch with employers. Candidates are not charged any fees for this service.",
            "Expat Boost also provides consulting and support services for Canadian immigration: profile assessment, guidance on federal and provincial immigration programs, application preparation and follow-up. These services are informative and supportive in nature; they do not replace each applicant's legal obligations or the sovereign decisions of immigration authorities (IRCC, MIFI, AAPR and the authorities of other countries concerned).",
            "Expat Boost is not a law firm and does not provide legal advice within the meaning of applicable law.",
          ],
        },
        {
          title: "5. Intellectual property",
          blocks: [
            "All content on this website (text, graphics, logo, structure) is the exclusive property of Expat Boost and is protected by copyright, except job offers, which remain the property of their authors. Any reproduction, representation or distribution, in whole or in part, without prior written permission is strictly prohibited.",
          ],
        },
        {
          title: "6. Limitation of liability",
          blocks: [
            "The information published on this website is general and indicative. Immigration rules and job offers change frequently; Expat Boost endeavours to keep information up to date but cannot guarantee that all content is accurate, complete or current. Expat Boost accepts no liability for decisions made by users based on information available on the website.",
          ],
        },
        {
          title: "7. Governing law",
          blocks: [
            "This legal notice is governed by French law. Any dispute relating to the use of the website will be submitted to the competent courts.",
          ],
        },
      ],
    },
  },
};
