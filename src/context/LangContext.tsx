"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "hi";
const KEY = "albax-lang-v1";

type Value = { lang: Lang; setLang: (l: Lang) => void };
const Ctx = createContext<Value>({ lang: "en", setLang: () => undefined });

export function LangProvider({ children }: { children: ReactNode }) {
  // always start in English so server and first client render match, then restore the saved choice
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      if (window.localStorage.getItem(KEY) === "hi") setLangState("hi");
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(KEY, l);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang(): Value {
  return useContext(Ctx);
}

/** Inline text in the chosen language. Works inside server components too. */
export function T({ en, hi }: { en: string; hi: string }) {
  return <>{useContext(Ctx).lang === "hi" ? hi : en}</>;
}

/** For attributes and strings that cannot be JSX (placeholders, aria-labels). */
export function useT(): (en: string, hi: string) => string {
  const { lang } = useContext(Ctx);
  return (en, hi) => (lang === "hi" ? hi : en);
}
