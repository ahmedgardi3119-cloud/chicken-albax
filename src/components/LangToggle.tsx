"use client";

import { Languages } from "lucide-react";
import { useLang } from "@/context/LangContext";

export default function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "hi" ? "en" : "hi")}
      aria-label={lang === "hi" ? "Switch to English" : "हिंदी में बदलें"}
      className={`inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-white/90 transition hover:border-brand-yellow hover:text-brand-yellow ${className}`}
    >
      <Languages size={14} />
      {lang === "hi" ? "EN" : "हिं"}
    </button>
  );
}
