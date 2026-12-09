import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useStoredState } from "../hooks/useStoredState.js";
import { HI } from "./hi.js";

// English is the source text: t("My PANs") gives the Hindi when Hindi is on and a translation exists, else the
// English. "{n}" placeholders are filled from vars: t("{n} open", { n: 3 }).
const LangContext = createContext({ lang: "en", setLang: () => {}, t: s => s });
export const useLang = () => useContext(LangContext);
export const useT = () => useContext(LangContext).t;

const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : text);

export function LangProvider({ children }) {
  const [lang, setLang] = useStoredState("lang", "en");
  useEffect(() => { document.documentElement.lang = lang === "hi" ? "hi" : "en-IN"; }, [lang]);
  const t = useCallback((text, vars) => fill(lang === "hi" ? HI[text] ?? text : text, vars), [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

// Header switch between English and Hindi
export function LangToggle() {
  const { lang, setLang } = useLang();
  const next = lang === "hi" ? "en" : "hi";
  return (
    <button
      onClick={() => setLang(next)}
      title={lang === "hi" ? "Switch to English" : "हिंदी में देखें"}
      aria-label={lang === "hi" ? "Switch to English" : "Switch to Hindi"}
      className="size-10 grid place-items-center rounded-xl text-ink-2 hover:text-ink hover:bg-raised text-[15px] font-extrabold"
    >
      {lang === "hi" ? "En" : "अ"}
    </button>
  );
}
