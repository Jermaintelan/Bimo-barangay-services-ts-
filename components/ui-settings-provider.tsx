"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { type Locale, type TranslationValues, normalizeLocale, normalizeTheme, translate } from "@/lib/i18n";

type Theme = "light" | "dark";
type UiSettingsContextValue = {
  locale: Locale;
  theme: Theme;
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  t: (text: string, values?: TranslationValues) => string;
};

const UiSettingsContext = createContext<UiSettingsContextValue | null>(null);

function writePreferenceCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function UiSettingsProvider({
  children,
  initialLocale,
  initialTheme,
}: {
  children: React.ReactNode;
  initialLocale: string;
  initialTheme: string;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(() => normalizeLocale(initialLocale));
  const [theme, setThemeState] = useState<Theme>(() => normalizeTheme(initialTheme));

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    document.documentElement.lang = nextLocale === "fil" ? "fil" : "en";
    writePreferenceCookie("site-locale", nextLocale);
    router.refresh();
  }, [router]);

  const setTheme = useCallback((nextTheme: Theme) => {
    setThemeState(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    writePreferenceCookie("site-theme", nextTheme);
  }, []);

  const value = useMemo<UiSettingsContextValue>(() => ({
    locale,
    theme,
    setLocale,
    setTheme,
    t: (text, values) => translate(text, locale, values),
  }), [locale, setLocale, setTheme, theme]);

  return <UiSettingsContext.Provider value={value}>{children}</UiSettingsContext.Provider>;
}

export function useUiSettings() {
  const context = useContext(UiSettingsContext);
  if (!context) throw new Error("useUiSettings must be used within UiSettingsProvider.");
  return context;
}
