import { useEffect, useSyncExternalStore } from "react";
import { apiRequest } from "@/services/http";

export type Lang = "ar" | "en";
type Texts = Record<string, string>;
let state: { lang: Lang; texts: Texts } = { lang: "ar", texts: {} };
const serverState = state;
const listeners = new Set<() => void>();
const emit = (next: typeof state) => { state = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export async function setLanguage(lang: Lang) {
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  emit({ lang, texts: {} });
  try {
    const res = await apiRequest("/api/abp/application-localization", { query: { cultureName: lang, onlyDynamics: false } });
    const texts: Texts = {};
    Object.values((res?.resources ?? {}) as Record<string, { texts?: Texts }>).forEach((r) => Object.assign(texts, r.texts));
    if (state.lang === lang) emit({ lang, texts });
  } catch { /* نستخدم النص الاحتياطي لو الباك مش متاح */ }
}

export function useI18n() {
  const { lang, texts } = useSyncExternalStore(subscribe, () => state, () => serverState);
  useEffect(() => { void setLanguage(localStorage.getItem("lang") === "en" ? "en" : "ar"); }, []);
  const t = (key: string, ar: string, en: string) => texts[key] ?? (lang === "ar" ? ar : en);
  return { lang, dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const), t, toggle: () => void setLanguage(lang === "ar" ? "en" : "ar") };
}
