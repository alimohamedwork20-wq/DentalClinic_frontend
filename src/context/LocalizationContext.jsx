import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import ar from "@/localization/ar.json";
import en from "@/localization/en.json";
import { AbpService } from "@/services/PlatformService";

const dictionaries = { ar, en };
const LocalizationContext = createContext(null);
const STORAGE_KEY = "dental-clinic-language";

export function LocalizationProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    if (typeof window === "undefined") return "ar";
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "ar";
  });
  const [serverTexts, setServerTexts] = useState({});

  const setLanguage = useCallback((next) => {
    const value = next === "en" ? "en" : "ar";
    setLanguageState(value);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, value);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    }
    let active = true;
    AbpService.getLocalization(language === "ar" ? "ar" : "en", false)
      .then((result) => {
        if (!active) return;
        const resources = result?.resources ?? {};
        const merged = {};
        Object.values(resources).forEach((resource) => Object.assign(merged, resource?.texts ?? {}));
        setServerTexts(merged);
      })
      .catch(() => setServerTexts({}));
    return () => { active = false; };
  }, [language]);

  const localize = useCallback((key, fallback) => {
    const local = dictionaries[language]?.[key];
    return serverTexts[key] || local || fallback || key;
  }, [language, serverTexts]);

  const value = useMemo(() => ({ language, setLanguage, localize, direction: language === "ar" ? "rtl" : "ltr" }), [language, setLanguage, localize]);
  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization() {
  const context = useContext(LocalizationContext);
  if (!context) throw new Error("useLocalization must be used inside LocalizationProvider");
  return context;
}
