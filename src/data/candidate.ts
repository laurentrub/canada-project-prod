import { z } from "zod";
import { COUNTRIES, type CountryCode } from "./countries";
import { SECTORS } from "./offers";

export const EDUCATION = [
  "none",
  "secondary",
  "vocational",
  "bachelor",
  "master",
  "doctorate",
] as const;
export const EXPERIENCE = ["0", "1-2", "3-5", "6-10", "10+"] as const;
export const YES_NO_UNSURE = ["yes", "no", "unsure"] as const;
export const LEVELS = ["none", "A1", "A2", "B1", "B2", "C1", "C2", "native"] as const;
export const WORK_RIGHTS = ["none", "eu", "canada", "us", "permit"] as const;
export const TIMELINES = ["asap", "6m", "12m", "later", "unsure"] as const;
export const FAMILY = ["alone", "couple", "family"] as const;
export const REFUSAL = ["no", "yes"] as const;
export const HEAR_ABOUT = ["search", "social", "referral", "employer", "other"] as const;

const COUNTRY_CODES = COUNTRIES.map((c) => c.code) as [CountryCode, ...CountryCode[]];

/** Profil candidat : validé côté client et côté serveur avec le même schéma. */
export const candidateProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  birthYear: z.coerce
    .number()
    .int()
    .min(1940)
    .max(new Date().getFullYear() - 16),
  nationality: z.string().trim().min(1).max(200),
  residence: z.string().trim().min(1).max(100),
  city: z.string().trim().max(100).optional().default(""),
  education: z.enum(EDUCATION),
  field: z.string().trim().max(200).optional().default(""),
  occupation: z.string().trim().min(1).max(200),
  sector: z.enum(SECTORS),
  experience: z.enum(EXPERIENCE),
  regulated: z.enum(YES_NO_UNSURE),
  french: z.enum(LEVELS),
  english: z.enum(LEVELS),
  german: z.enum(LEVELS),
  languageTest: z.string().trim().max(200).optional().default(""),
  countries: z.array(z.enum(COUNTRY_CODES)).min(1),
  workRights: z.enum(WORK_RIGHTS),
  timeline: z.enum(TIMELINES),
  family: z.enum(FAMILY),
  refusal: z.enum(REFUSAL),
  notes: z.string().trim().max(3000).optional().default(""),
  hearAbout: z.enum(HEAR_ABOUT).optional(),
  consent: z.literal(true),
  lang: z.enum(["fr", "en"]),
});

export type CandidateProfile = z.infer<typeof candidateProfileSchema>;
