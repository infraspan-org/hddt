export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = "2026-12-01";

// Sanity fields are stored per language, not per market (en-AU/en-TH share `en`)
export const languages = [
  { id: "en", title: "English" },
  { id: "th", title: "ไทย" },
] as const;

export type LanguageId = (typeof languages)[number]["id"];

export function toLanguageId(locale: string): LanguageId {
  const id = locale.split("-")[0];
  return languages.some((l) => l.id === id) ? (id as LanguageId) : "en";
}
