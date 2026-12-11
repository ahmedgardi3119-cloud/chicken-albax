import type { CSSProperties } from "react";
import { Star } from "lucide-react";
import Reveal from "./Reveal";
import { MAPS_LINK } from "@/data/site";
import { getContent } from "@/lib/content-store";

export default async function Reviews() {
  const { reviews } = await getContent();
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
        {reviews.length > 0 && (
          <ul className="mt-8 grid gap-4 text-left sm:grid-cols-2">
            {reviews.map((r, i) => (
              <li key={i} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <div className="flex gap-0.5 text-brand-yellow" aria-label={`${r.stars} out of 5 stars`}>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <Star key={n} size={16} fill={n < r.stars ? "currentColor" : "none"} />
                  ))}
                </div>
                <p className="mt-2 text-sm text-white/85">&ldquo;{r.text}&rdquo;</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-white/60">
                  {r.name}
                </p>
              </li>
            ))}
          </ul>
        )}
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
