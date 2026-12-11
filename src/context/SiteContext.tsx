"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Settings } from "@/lib/content-schema";

const SiteContext = createContext<Settings | null>(null);

export function SiteProvider({
  settings,
  children,
}: {
  settings: Settings;
  children: ReactNode;
}) {
  return <SiteContext.Provider value={settings}>{children}</SiteContext.Provider>;
}

export function useSettings(): Settings {
  const s = useContext(SiteContext);
  if (!s) throw new Error("useSettings must be used inside <SiteProvider>");
  return s;
}
