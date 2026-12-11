"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type HighlightCard = {
  name: string;
  desc: string;
  from: number;
  tag?: string;
  category: string;
  photo?: string;
};

const GAP = 16;

/** Swipeable right-to-left carousel with a dish photo behind every red card. */
export default function HighlightsCarousel({ items }: { items: HighlightCard[] }) {
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const visible = useRef(false);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(0);

  const step = useCallback(() => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    return card ? card.offsetWidth + GAP : 300;
  }, []);

  const goTo = useCallback(
    (i: number) => {
      track.current?.scrollTo({ left: i * step(), behavior: "smooth" });
    },
    [step],
  );

  const next = useCallback(() => {
    const el = track.current;
    if (!el) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 6) goTo(0);
    else el.scrollBy({ left: step(), behavior: "smooth" });
  }, [goTo, step]);

  const prev = () => {
    const el = track.current;
    if (!el) return;
    if (el.scrollLeft <= 6) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: -step(), behavior: "smooth" });
  };

  // Auto-advance (right to left) while visible and not touched
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    const id = setInterval(() => {
      if (!paused.current && visible.current && !document.hidden) next();
    }, 3200);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [next]);

  const hold = () => {
    paused.current = true;
    if (resume.current) clearTimeout(resume.current);
  };
  const release = (delay = 0) => {
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(() => {
      paused.current = false;
    }, delay);
  };

  return (
    <div className="relative">
      <div
        ref={track}
        onScroll={(e) => {
          const i = Math.round(e.currentTarget.scrollLeft / step());
          setActive((a) => (a === i ? a : Math.max(0, Math.min(items.length - 1, i))));
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && hold()}
        onPointerLeave={(e) => e.pointerType === "mouse" && release()}
        onTouchStart={hold}
        onTouchEnd={() => release(4500)}
        onFocus={hold}
        onBlur={() => release()}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((h, i) => (
          <Link
            key={h.name}
            href={`/menu?category=${h.category}`}
            style={{ animationDelay: `${i * 90}ms` }}
            className="group relative flex h-[26rem] w-[78vw] max-w-[19rem] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-brand-charcoal p-5 shadow-card ring-1 ring-white/15 transition duration-300 hover:-translate-y-1.5 hover:ring-brand-yellow/60 sm:w-72"
          >
            {/* dish photo behind the red tint */}
            {h.photo && (
              <Image
                src={h.photo}
                alt=""
                fill
                sizes="(min-width: 640px) 288px, 78vw"
                className="object-cover transition duration-700 group-hover:scale-110"
              />
            )}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
            />
            {/* light streak on hover */}
            <span
              aria-hidden
              className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/4 -skew-x-12 bg-white/30 blur-sm group-hover:animate-shine"
            />

            {h.tag && (
              <span className="relative z-10 ml-auto rounded-full bg-brand-yellow px-3 py-1 text-[11px] font-bold uppercase text-brand-charcoal shadow-card">
                {h.tag}
              </span>
            )}

            <div className="relative z-10 mt-auto">
              <h3 className="font-display text-3xl uppercase leading-none tracking-wide [text-shadow:0_2px_6px_rgba(0,0,0,0.5)]">
                {h.name}
              </h3>
              <p className="mt-2 text-sm text-white/90 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">
                {h.desc}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-full bg-black/40 px-3 py-1 text-sm font-bold text-brand-yellow backdrop-blur">
                  From ₹{h.from}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-white">
                  Order <ChevronRight size={16} className="group-hover:animate-nudge" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* arrows (desktop) */}
      <button
        type="button"
        aria-label="Previous dish"
        onClick={prev}
        className="absolute -left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand-yellow text-brand-charcoal shadow-card transition hover:scale-110 active:scale-95 md:flex"
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Next dish"
        onClick={next}
        className="absolute -right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-brand-yellow text-brand-charcoal shadow-card transition hover:scale-110 active:scale-95 md:flex"
      >
        <ChevronRight />
      </button>

      {/* dots + swipe hint */}
      <div className="mt-1 flex items-center justify-center gap-2">
        {items.map((h, i) => (
          <button
            key={h.name}
            type="button"
            aria-label={`Show ${h.name}`}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === active ? "w-6 bg-brand-yellow" : "w-2 bg-white/30"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 flex items-center justify-center gap-1 text-xs uppercase tracking-widest text-white/50 md:hidden">
        Swipe <ChevronRight size={14} className="animate-nudge" />
      </p>
    </div>
  );
}
