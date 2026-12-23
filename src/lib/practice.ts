// The part of a doctor's profile they may change at any time. The application form and the
// My Profile page both use it. The API has the same limits.

import { splitList } from "@/lib/validation";
import type { ConsultationMode, DoctorProfile } from "@/types";

export const BIO_LIMIT = 1000;

/** What an approved doctor sends to the API */
export interface PracticeValues {
  clinicName: string;
  city: string;
  consultationFee: number; // in BDT
  modes: ConsultationMode[];
  bio: string;
  languages: string[];
  expertise: string[];
}

export type VisitChoice = ConsultationMode | "both";

/** The same values as texts, for the form fields */
export type PracticeFields = Record<
  "clinicName" | "city" | "consultationFee" | "visits" | "bio" | "expertise" | "languages",
  string
>;

export const toPracticeFields = (profile: DoctorProfile | null): PracticeFields => ({
  clinicName: profile?.clinic.name ?? "",
  city: profile?.city ?? "",
  consultationFee: profile ? String(profile.consultationFee) : "",
  visits: (profile?.modes.length === 1 ? profile.modes[0] : "both") satisfies VisitChoice,
  bio: profile?.bio ?? "",
  expertise: profile?.expertise.join(", ") ?? "",
  languages: profile?.languages.join(", ") ?? "",
});

export const toPracticeValues = (fields: PracticeFields): PracticeValues => ({
  clinicName: fields.clinicName.trim(),
  city: fields.city,
  consultationFee: Number(fields.consultationFee),
  modes: fields.visits === "both" ? ["in-person", "online"] : [fields.visits as ConsultationMode],
  bio: fields.bio.trim(),
  languages: splitList(fields.languages),
  expertise: splitList(fields.expertise),
});

export const isWholeNumber = (text: string, least: number, most: number) =>
  /^\d+$/.test(text.trim()) && Number(text) >= least && Number(text) <= most;

/** Checks a list typed with commas. Returns what is wrong, or undefined. */
export function checkList(text: string, most: number, missing: string) {
  const items = splitList(text);
  if (items.length === 0) return missing;
  if (items.length > most) return `List up to ${most}, separated by commas.`;
  if (items.some((item) => item.length > 80))
    return "Put a comma between them. Each one can have up to 80 characters.";
}

/** In the order of the fields on screen, because the cursor moves to the first one */
export function findPracticeErrors(fields: PracticeFields) {
  const errors: Partial<PracticeFields> = {};
  if (fields.clinicName.trim().length < 3)
    errors.clinicName = "Enter the name of your clinic or hospital.";
  if (!fields.city) errors.city = "Choose a city.";
  if (!isWholeNumber(fields.consultationFee, 100, 20_000))
    errors.consultationFee = "Enter a fee from 100 to 20,000 taka.";
  if (fields.bio.trim().length < 20) errors.bio = "Write a little more (at least 20 characters).";
  const expertise = checkList(fields.expertise, 12, "Enter at least one, like Hypertension.");
  if (expertise) errors.expertise = expertise;
  const languages = checkList(fields.languages, 8, "Enter at least one, like Bangla.");
  if (languages) errors.languages = languages;
  return errors;
}
