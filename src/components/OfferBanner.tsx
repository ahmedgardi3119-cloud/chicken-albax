import Link from "next/link";
import { Megaphone } from "lucide-react";
import type { Banner } from "@/lib/content-schema";

/** Offer / festival strip, switched on and off from /admin. */
export default function OfferBanner({ banner }: { banner: Banner }) {
  if (!banner.enabled || !banner.text) return null;
  const inner = (
    <>
      <Megaphone size={18} className="shrink-0" />
      <span>{banner.text}</span>
    </>
  );
  const cls =
    "mx-auto flex max-w-6xl items-center justify-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-center text-sm font-bold text-brand-charcoal shadow-card";
  return (
    <div className="px-4 pt-3">
      {banner.link.startsWith("/") ? (
        <Link href={banner.link} className={cls}>
          {inner}
        </Link>
      ) : banner.link ? (
        <a href={banner.link} target="_blank" rel="noopener noreferrer" className={cls}>
          {inner}
        </a>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </div>
  );
}
