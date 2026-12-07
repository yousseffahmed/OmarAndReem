"use client";

import { createContext, useContext, useLayoutEffect, useSyncExternalStore, type ReactNode } from "react";
import { weddingNames } from "@/config/wedding";
import { direction, languageCookie, readLanguage, type Language } from "./language";
import { messages } from "./messages";

const LanguageContext = createContext<Language>("en");
const changeEvent = "invitation-language-change";
let selected: Language | undefined;

function subscribe(callback: () => void) {
  window.addEventListener(changeEvent, callback);
  return () => window.removeEventListener(changeEvent, callback);
}

function getLanguage() {
  const cookie = document.cookie.split("; ").find((entry) => entry.startsWith(`${languageCookie}=`));
  return selected ?? readLanguage(cookie?.split("=")[1]);
}

function setLanguage(language: Language) {
  selected = language;
  document.cookie = `${languageCookie}=${language}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  window.dispatchEvent(new Event(changeEvent));
}

export function LanguageProvider({ initialLanguage, children }: { initialLanguage: Language; children: ReactNode }) {
  const language = useSyncExternalStore(subscribe, getLanguage, () => initialLanguage);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction(language);
    document.title = `${weddingNames(language)} · ${messages[language].title}`;
    for (const name of ["application-name", "apple-mobile-web-app-title"]) {
      document.querySelector(`meta[name="${name}"]`)?.setAttribute("content", weddingNames(language));
    }
  }, [language]);

  return <LanguageContext.Provider value={language}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const language = useContext(LanguageContext);
  return { language, setLanguage, t: messages[language] };
}
