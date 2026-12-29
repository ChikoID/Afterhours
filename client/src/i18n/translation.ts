import { createContext, useContext } from "react";
import { id, en, type Key } from "@/i18n/dictionary";

export type Language = "id" | "en";
export const storageKey = "afterhours.language";
export function readLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === "en" ? "en" : "id";
  } catch {
    return "id";
  }
}

export function translator(language: Language) {
  const dictionary = language === "en" ? en : id;
  function t(key: Key, values?: Record<string, string | number>) {
    const template = Object.hasOwn(dictionary, key) ? dictionary[key] : key;
    return values ? template.replace(/\{(\w+)\}/g, (token, name) =>
      Object.hasOwn(values, name) ? String(values[name]) : token) : template;
  }
  // Only for application-owned labels and feedback, never story or user content.
  function label(value: string) {
    return value.replace(/\S(?:[^\n]*\S)?/g, part => t(part as Key));
  }
  return { language, t, label };
}

export const translations = { id: translator("id"), en: translator("en") };
export const TranslationContext = createContext({
  ...translations.id,
  setLanguage: (_language: Language) => { void _language; },
});
export function useTranslation() {
  return useContext(TranslationContext);
}
