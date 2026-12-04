"use client";

import { useEffect, useRef } from "react";

/**
 * Thin yellow scroll-progress bar, plus a --sy variable on the hero so it can
 * parallax. Only the hero element is touched, so scrolling stays cheap.
 */
export default function ScrollEffects() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hero = document.getElementById("top");
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
      if (hero && !reduce && y < 1400) hero.style.setProperty("--sy", String(y));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-1"
    >
      <div
        ref={bar}
        className="h-full origin-left scale-x-0 bg-brand-yellow shadow-[0_0_8px_rgba(255,195,0,0.8)]"
      />
    </div>
  );
}
