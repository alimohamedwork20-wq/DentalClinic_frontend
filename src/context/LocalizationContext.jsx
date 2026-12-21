import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { AuthService } from "@/services/AuthService";

const LocalizationContext = createContext(null);

const cultureNames = {
  ar: "ar",
  en: "en",
};

function extractTexts(values, resourceName) {
  if (!values) return {};

  if (resourceName) {
    return values[resourceName] ?? {};
  }

  const texts = {};

  Object.values(values).forEach((resource) => {
    Object.assign(texts, resource ?? {});
  });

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

    if (typeof window !== "undefined") {
      localStorage.setItem("dental-clinic-language", value);
    }
  }, []);

  const applyConfiguration = useCallback((result) => {
    setConfiguration(result ?? null);

    // Application Configuration -> localization -> values
    setServerResources(result?.localization?.values ?? {});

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
        if (active) {
          applyConfiguration(result);
        }
      })
      .catch((error) => {
        console.error("Failed to load application configuration:", error);

        if (active) {
          setServerResources({});
          setGrantedPolicies({});
        }
      });

    return () => {
      active = false;
    };
  }, [language, applyConfiguration]);

  const localize = useCallback(
    (key, fallback, resourceName) => {
      const texts = extractTexts(serverResources, resourceName);

      return texts[key] || fallback || key;
    },
    [serverResources],
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      localize,
      direction: language === "ar" ? "rtl" : "ltr",
      grantedPolicies,
      configuration,
      refreshConfiguration,
    }),
    [language, setLanguage, localize, grantedPolicies, configuration, refreshConfiguration],
  );

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useLocalization(resourceName) {
  const context = useContext(LocalizationContext);

  if (!context) {
    throw new Error("useLocalization must be used inside LocalizationProvider");
  }

  const localize = useCallback(
    (key, fallback) => context.localize(key, fallback, resourceName),
    [context.localize, resourceName],
  );

  return {
    ...context,
    localize,
  };
}
