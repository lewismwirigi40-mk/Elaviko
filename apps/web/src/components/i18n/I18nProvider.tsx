"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getStoredLocale,
  setStoredLocale,
  setActiveLocale,
  translate,
  type Locale,
  type DictionaryMap,
} from "@/lib/t";
import { serviceDictionaryFallback } from "@/lib/dictionary-fallback";
import { api } from "@/lib/api";

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, fallback?: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [dict, setDict] = useState<DictionaryMap>(serviceDictionaryFallback);

  useEffect(() => {
    const stored = getStoredLocale();
    setLocaleState(stored);
    setActiveLocale(stored, serviceDictionaryFallback);

    // Fetch DB dictionary (admin-editable) — fallback to service dictionary
    api
      .get<{ ok: boolean; entries?: Array<{ key: string; value: string }> }>(
        `/api/dictionary?locale=${stored}`,
      )
      .then((res) => {
        if (res.entries && res.entries.length > 0) {
          const merged: DictionaryMap = { ...serviceDictionaryFallback };
          for (const e of res.entries) merged[e.key] = e.value;
          setDict(merged);
          setActiveLocale(stored, merged);
        }
      })
      .catch(() => {
        // Keep fallback dictionary silently
      });
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setStoredLocale(l);
    setLocaleState(l);
    setActiveLocale(l, serviceDictionaryFallback);
  }, []);

  const tFn = useCallback(
    (key: string, fallback?: string, params?: Record<string, string | number>) =>
      translate(key, fallback ?? dict[key], params),
    [dict],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t: tFn }),
    [locale, setLocale, tFn],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
