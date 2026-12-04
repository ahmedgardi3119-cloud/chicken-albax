import type { CSSProperties } from "react";
import { Star } from "lucide-react";
import Reveal from "./Reveal";
import { MAPS_LINK } from "@/data/site";

export default function Reviews() {
  return (
    <section id="reviews" className="bg-brand-charcoal py-16 sm:py-20">
      <Reveal className="mx-auto max-w-3xl px-4 text-center">
        <p className="font-semibold uppercase tracking-widest text-brand-yellow">
          Reviews
        </p>
        <h2 className="section-title mt-2">Loved by Mumbra</h2>
        <div
          className="mt-4 flex justify-center gap-1 text-brand-yellow"
          aria-hidden
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={28} fill="currentColor" className="star" style={{ "--sd": `${300 + i * 140}ms` } as CSSProperties} />
          ))}
        </div>
        <p className="mt-4 text-white/80">
          See what our customers say about us on Google, or share your own
          experience after your meal.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-yellow"
          >
            <Star size={18} /> Read Google reviews
          </a>
          <a
            href={MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            Write a review
          </a>
        </div>
      </Reveal>
    </section>
  );
}
