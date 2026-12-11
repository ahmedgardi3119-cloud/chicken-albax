import Link from "next/link";
import { getContent } from "@/lib/content-store";
import HighlightsCarousel, { type HighlightCard } from "./HighlightsCarousel";
import Reveal from "./Reveal";

export default async function Highlights() {
  const { highlights } = await getContent();
  if (highlights.length === 0) return null;
  const items: HighlightCard[] = highlights.map((h) => ({
    name: h.name,
    desc: h.desc,
    from: h.from,
    tag: h.tag,
    category: h.category,
    photo: h.photo,
  }));

  return (
    <section
      id="highlights"
      className="relative overflow-hidden bg-brand-charcoal py-16 sm:py-20"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 animate-drift rounded-full bg-brand-yellow/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 animate-drift rounded-full bg-brand-yellow/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl px-4">
        <Reveal className="text-center">
          <p className="font-semibold uppercase tracking-widest text-brand-yellow">
            Menu Highlights
          </p>
          <h2 className="section-title mt-2">What everyone is ordering</h2>
        </Reveal>

        <Reveal className="mt-8" delay={120}>
          <HighlightsCarousel items={items} />
        </Reveal>

        <Reveal className="mt-8 text-center">
          <Link href="/menu" className="btn btn-yellow">
            View full menu &amp; order
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
