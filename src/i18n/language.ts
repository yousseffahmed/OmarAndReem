export type Language = "en" | "ar";

export const languageCookie = "invitation-language";

export function readLanguage(value?: string): Language {
  return value === "ar" ? "ar" : "en";
}

export function direction(language: Language) {
  return language === "ar" ? "rtl" : "ltr";
}

export const locales = { en: "en-GB", ar: "ar-EG" } as const;
