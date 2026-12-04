import Image from "next/image";
import Link from "next/link";
import { HIGHLIGHTS } from "@/data/menu";
import Reveal from "./Reveal";
import BucketIcon from "./BucketIcon";

const HIGHLIGHT_CATEGORY = {
  "Crispy Fried Chicken": "crispy",
  "Chicken Cheeza": "pizza",
  "Zinger & Crispy Burgers": "burgers",
  "Loaded Wraps": "wraps",
  "Cheesy Loaded Fries": "fries",
  "Chicken Drumsticks": "crispy",
  "Al-Baik Special Platter": "crispy",
} as const;

export default function Highlights() {
  return (
    <section id="highlights" className="bg-brand-charcoal py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal className="text-center">
          <p className="font-semibold uppercase tracking-widest text-brand-yellow">
            Menu Highlights
          </p>
          <h2 className="section-title mt-2">What everyone is ordering</h2>
        </Reveal>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <Reveal as="li" key={h.name} delay={(i % 4) * 90} from="zoom">
              <Link
                href={`/menu?category=${HIGHLIGHT_CATEGORY[h.name as keyof typeof HIGHLIGHT_CATEGORY]}`}
                className="group relative block h-full overflow-hidden rounded-2xl bg-gradient-to-br from-brand-red to-brand-red-dark p-5 shadow-card transition hover:-translate-y-1"
              >
                {h.tag && (
                  <span className="absolute right-3 top-3 rounded-full bg-brand-yellow px-2 py-0.5 text-[10px] font-bold uppercase text-brand-charcoal">
                    {h.tag}
                  </span>
                )}
                <div
                  className="flex min-h-[3.5rem] items-center text-5xl group-hover:animate-wiggle"
                  aria-hidden
                >
                  {h.emoji === "platter" ? (
                    <Image
                      src="/platter.webp"
                      alt=""
                      width={467}
                      height={371}
                      className="h-28 w-auto drop-shadow-[0_6px_8px_rgba(0,0,0,0.3)]"
                    />
                  ) : h.emoji === "burger" ? (
                    <Image
                      src="/burger.webp"
                      alt=""
                      width={600}
                      height={609}
                      className="h-20 w-auto drop-shadow-[0_6px_8px_rgba(0,0,0,0.3)]"
                    />
                  ) : h.emoji === "bucket" ? (
                    <BucketIcon className="h-20 w-auto" />
                  ) : (
                    h.emoji
                  )}
                </div>
                <h3 className="mt-3 font-display text-2xl uppercase tracking-wide">
                  {h.name}
                </h3>
                <p className="mt-1 text-sm text-white/85">{h.desc}</p>
                <p className="mt-3 text-sm font-bold text-brand-yellow">
                  From ₹{h.from}
                </p>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-10 text-center">
          <Link href="/menu" className="btn btn-yellow">
            View full menu &amp; order
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
