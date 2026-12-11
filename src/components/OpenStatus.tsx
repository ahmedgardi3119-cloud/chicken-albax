"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/context/SiteContext";
import { useT } from "@/context/LangContext";
import { hourLabel, isOpenAt, istHour } from "@/lib/hours";

export default function OpenStatus() {
  const { openHour, closeHour } = useSettings();
  const [open, setOpen] = useState<boolean | null>(null);
  const t = useT();

  useEffect(() => {
    const check = () => setOpen(isOpenAt(istHour(), openHour, closeHour));
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, [openHour, closeHour]);

  if (open === null) {
    return <span className="inline-block h-7" aria-hidden />;
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
        open ? "bg-green-500/20 text-green-200" : "bg-black/30 text-white/80"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          open ? "animate-pulse bg-green-400" : "bg-white/50"
        }`}
      />
      {open
        ? t(`Open now · until ${hourLabel(closeHour)}`, `अभी खुला है · ${hourLabel(closeHour)} तक`)
        : t(`Closed · opens at ${hourLabel(openHour)}`, `बंद है · ${hourLabel(openHour)} बजे खुलेगा`)}
    </span>
  );
}
