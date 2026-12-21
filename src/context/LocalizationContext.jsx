import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthService } from "@/services/AuthService";

const LocalizationContext = createContext(null);
const cultureNames = { ar: "ar", en: "en" };

function extractTexts(localization, resourceName) {
  const resources = localization?.resources ?? {};
  if (resourceName) return resources[resourceName]?.texts ?? {};
  const texts = {};
  Object.values(resources).forEach((resource) => Object.assign(texts, resource?.texts ?? {}));
  return texts;
}

export function LocalizationProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    if (typeof window === "undefined") return "ar";
    return localStorage.getItem("dental-clinic-language") === "en" ? "en" : "ar";
  });
  const [serverResources, setServerResources] = useState({});
  const [grantedPolicies, setGrantedPolicies] = useState({});
  const [configuration, setConfiguration] = useState(null);

  const setLanguage = useCallback((next) => {
    const value = next === "en" ? "en" : "ar";
    setLanguageState(value);
    if (typeof window !== "undefined") localStorage.setItem("dental-clinic-language", value);
  }, []);

  const applyConfiguration = useCallback((result) => {
    setConfiguration(result ?? null);
    setServerResources(result?.localization?.resources ?? {});
    setGrantedPolicies(result?.auth?.grantedPolicies ?? {});
  }, []);

  const refreshConfiguration = useCallback(async () => {
    const result = await AuthService.getApplicationConfiguration(true, cultureNames[language]);
    applyConfiguration(result);
    return result;
  }, [language, applyConfiguration]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
      document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    }
    let active = true;
    AuthService.getApplicationConfiguration(true, cultureNames[language])
      .then((result) => {
        if (active) applyConfiguration(result);
      })
      .catch(() => {
        if (active) {
          setServerResources({});
          setGrantedPolicies({});
        }
      });
    return () => { active = false; };
  }, [language, applyConfiguration]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    localize: (key, fallback, resourceName) => {
      const texts = extractTexts({ resources: serverResources }, resourceName);
      return texts[key] || fallback || key;
    },
    direction: language === "ar" ? "rtl" : "ltr",
    grantedPolicies,
    configuration,
    refreshConfiguration,
  }), [language, setLanguage, serverResources, grantedPolicies, configuration, refreshConfiguration]);

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization(resourceName) {
  const context = useContext(LocalizationContext);
  if (!context) throw new Error("useLocalization must be used inside LocalizationProvider");
  const localize = useCallback((key, fallback) => context.localize(key, fallback, resourceName), [context.localize, resourceName]);
  return { ...context, localize };
}
