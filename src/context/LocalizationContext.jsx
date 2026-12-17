import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthService } from "@/services/AuthService";

const LocalizationContext = createContext(null);
const cultureNames = { ar: "ar", en: "en" };

function extractTexts(localization) {
  const resources = localization?.resources ?? {};
  const texts = {};
  Object.values(resources).forEach((resource) => Object.assign(texts, resource?.texts ?? {}));
  return texts;
}

export function LocalizationProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    if (typeof window === "undefined") return "ar";
    return localStorage.getItem("dental-clinic-language") === "en" ? "en" : "ar";
  });
  const [serverTexts, setServerTexts] = useState({});
  const [grantedPolicies, setGrantedPolicies] = useState({});
  const [configuration, setConfiguration] = useState(null);

  const setLanguage = useCallback((next) => {
    const value = next === "en" ? "en" : "ar";
    setLanguageState(value);
    if (typeof window !== "undefined") localStorage.setItem("dental-clinic-language", value);
  }, []);

  const refreshConfiguration = useCallback(async () => {
    const result = await AuthService.getApplicationConfiguration(true, cultureNames[language]);
    setConfiguration(result ?? null);
    setServerTexts(extractTexts(result?.localization));
    setGrantedPolicies(result?.auth?.grantedPolicies ?? {});
    return result;
  }, [language]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    }
    let active = true;
    AuthService.getApplicationConfiguration(true, cultureNames[language])
      .then((result) => {
        if (!active) return;
        setConfiguration(result ?? null);
        setServerTexts(extractTexts(result?.localization));
        setGrantedPolicies(result?.auth?.grantedPolicies ?? {});
      })
      .catch(() => {
        if (active) {
          setServerTexts({});
          setGrantedPolicies({});
        }
      });
    return () => { active = false; };
  }, [language]);

  const localize = useCallback((key, fallback) => serverTexts[key] || fallback || key, [serverTexts]);
  const value = useMemo(() => ({
    language, setLanguage, localize, direction: language === "ar" ? "rtl" : "ltr",
    grantedPolicies, configuration, refreshConfiguration,
  }), [language, setLanguage, localize, grantedPolicies, configuration, refreshConfiguration]);

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization() {
  const context = useContext(LocalizationContext);
  if (!context) throw new Error("useLocalization must be used inside LocalizationProvider");
  return context;
}
