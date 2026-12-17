"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import en from "./locales/en.js";
import bn from "./locales/bn.js";
import hi from "./locales/hi.js";

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
];

export const translations = {
  en,
  bn,
  hi,
};

export function getNestedTranslation(obj, keyPath) {
  if (!obj || !keyPath) return keyPath;
  const parts = keyPath.split(".");
  let current = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = current[part];
    } else {
      return null;
    }
  }
  return typeof current === "string" ? current : null;
}

export function translate(lang, keyPath, params = {}) {
  const selectedLocale = translations[lang] || translations.en;
  let text = getNestedTranslation(selectedLocale, keyPath);

  // Fallback to English if translation is missing in regional locale
  if (text === null && lang !== "en") {
    if (process.env.NODE_ENV === "development") {
      console.warn(`[i18n] Missing translation key "${keyPath}" for language "${lang}", falling back to English.`);
    }
    text = getNestedTranslation(translations.en, keyPath);
  }

  if (text === null) {
    return keyPath;
  }

  // Parameter substitution: {name} -> params.name
  if (params && typeof params === "object") {
    for (const [k, v] of Object.entries(params)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }

  return text;
}

const I18nContext = createContext({
  language: "en",
  setLanguage: () => {},
  t: (keyPath, params) => keyPath,
  languages: SUPPORTED_LANGUAGES,
});

export function I18nProvider({ children, initialLang = "en" }) {
  const [language, setLanguageState] = useState(initialLang);

  useEffect(() => {
    try {
      const pathLangMatch = window.location.pathname.match(/^\/(bn|hi)(?:\/|$)/);
      const urlLang = pathLangMatch ? pathLangMatch[1] : null;
      const saved = urlLang || window.localStorage.getItem("ds_lang") || window.localStorage.getItem("lang");
      if (saved && translations[saved]) {
        setLanguageState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = "ltr";
      } else {
        document.documentElement.dir = "ltr";
      }
    } catch {}
  }, []);

  const setLanguage = (langCode) => {
    if (translations[langCode]) {
      setLanguageState(langCode);
      try {
        window.localStorage.setItem("ds_lang", langCode);
        window.localStorage.setItem("lang", langCode);
        document.documentElement.lang = langCode;
        document.documentElement.dir = "ltr";
      } catch {}
    }
  };

  const t = (keyPath, params) => translate(language, keyPath, params);

  return React.createElement(
    I18nContext.Provider,
    { value: { language, setLanguage, t, languages: SUPPORTED_LANGUAGES } },
    children
  );
}

export function useTranslation() {
  return useContext(I18nContext);
}
