import Image from "next/image";
import { Instagram, Phone } from "lucide-react";
import { SITE } from "@/data/site";
import InstallApp from "./InstallApp";
import { getContent } from "@/lib/content-store";

export default async function Footer() {
  const { settings } = await getContent();
  return (
    <footer className="border-t border-white/10 bg-black pb-24 pt-10 sm:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center">
        <Image
          src="/logo-full.webp"
          alt="Chicken Albax - Original Taste"
          width={463}
          height={264}
          className="h-24 w-auto sm:h-28"
        />
        <p className="text-sm text-white/60">{SITE.tagline}</p>
        <p className="max-w-xl text-xs text-white/50">
          {SITE.addressOneLine}
        </p>
        <div className="flex items-center gap-5 text-sm">
          <a
            href={`tel:${settings.phoneTel}`}
            className="flex items-center gap-2 hover:text-brand-yellow"
          >
            <Phone size={16} /> {settings.phoneDisplay}
          </a>
          <a
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-brand-yellow"
          >
            <Instagram size={16} /> {SITE.instagramHandle}
          </a>
        </div>
        <InstallApp />
        <p className="text-xs text-white/40">
          © {new Date().getFullYear()} {SITE.name}. All rights reserved.
        </p>
      </div>

      {/* Sticky mobile call bar */}
      <a
        href={`tel:${settings.phoneTel}`}
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2 bg-brand-yellow py-3 text-sm font-bold uppercase tracking-wide text-brand-charcoal shadow-[0_-4px_16px_rgba(0,0,0,0.4)] sm:hidden"
      >
        <Phone size={18} /> Call to Order · {settings.phoneDisplay}
      </a>
    </footer>
  );
}
