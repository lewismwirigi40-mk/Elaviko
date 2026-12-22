import { serviceDictionaryFallback } from "./dictionary-fallback";

export type Locale = "en" | "sw";

const LOCALE_STORAGE_KEY = "elaviko_locale";

export function getStoredLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
  return raw === "sw" ? "sw" : "en";
}

export function setStoredLocale(locale: Locale): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }
}

export type DictionaryMap = Record<string, string>;

let activeLocale: Locale = "en";
let activeDictionary: DictionaryMap = {};

export function setActiveLocale(locale: Locale, dict: DictionaryMap): void {
  activeLocale = locale;
  activeDictionary = dict;
}

export function translate(
  key: string,
  fallback?: string,
  params?: Record<string, string | number>,
): string {
  let value =
    activeDictionary[key] ??
    serviceDictionaryFallback[key] ??
    fallback ??
    key;

  if (params) {
    for (const [k, v] of Object.entries(params)) {
      value = value.replaceAll(`{${k}}`, String(v));
    }
  }
  return value;
}

export function getActiveLocale(): Locale {
  return activeLocale;
}

export function t(
  key: string,
  fallback?: string,
  params?: Record<string, string | number>,
): string {
  return translate(key, fallback, params);
}
