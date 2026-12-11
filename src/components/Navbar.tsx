"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";
import { useSettings } from "@/context/SiteContext";
import { T, useT } from "@/context/LangContext";
import LangToggle from "./LangToggle";

const LINKS = [
  { href: "/menu", en: "Menu", hi: "मेन्यू" },
  { href: "/#about", en: "About", hi: "हमारे बारे में" },
  { href: "/#contact", en: "Contact", hi: "संपर्क" },
];

export default function Navbar() {
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const t = useT();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-brand-charcoal/95 backdrop-blur">
      <nav className="mx-auto flex h-[72px] sm:h-20 max-w-6xl items-center justify-between gap-3 overflow-hidden px-3 sm:px-4">
        <Link
          href="/#top"
          aria-label="Chicken Albax home"
          className="flex min-w-0 shrink items-center gap-2"
        >
          <Image
            src="/logo-full.webp"
            alt="Chicken Albax - Original Taste"
            width={463}
            height={264}
            priority
            className="h-14 w-auto shrink-0 sm:h-16"
          />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-sm font-semibold uppercase tracking-wide text-white/80 transition hover:text-brand-yellow"
              >
                <T en={l.en} hi={l.hi} />
              </Link>
            </li>
          ))}
          <li>
            <LangToggle />
          </li>
          <li>
            <a href={`tel:${settings.phoneTel}`} className="btn btn-yellow !py-2">
              <Phone size={16} /> <T en="Order Now" hi="ऑर्डर करें" />
            </a>
          </li>
        </ul>

        <LangToggle className="ml-auto md:hidden" />
        <button
          type="button"
          aria-label={open ? t("Close menu", "मेन्यू बंद करें") : t("Open menu", "मेन्यू खोलें")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 rounded-md p-2 text-white md:hidden"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-brand-charcoal md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-3 font-semibold uppercase tracking-wide text-white/90 hover:bg-white/5"
                >
                  <T en={l.en} hi={l.hi} />
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <a href={`tel:${settings.phoneTel}`} className="btn btn-yellow w-full">
                <Phone size={16} /> <T en="Order Now" hi="ऑर्डर करें" />: {settings.phoneDisplay}
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
