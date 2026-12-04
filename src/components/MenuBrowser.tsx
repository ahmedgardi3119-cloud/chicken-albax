"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Flame, Minus, Plus, Sparkles, Star } from "lucide-react";
import { MENU, type MenuCategory, type MenuItem, type Price } from "@/data/menu";
import { useCart } from "@/context/CartContext";
import BucketIcon from "./BucketIcon";

function VegDot({ veg }: { veg?: boolean }) {
  return (
    <span
      title={veg ? "Vegetarian" : "Non-vegetarian"}
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
      className={`mt-1.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border-2 ${
        veg ? "border-green-500" : "border-red-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          veg ? "bg-green-500" : "bg-red-500"
        }`}
      />
    </span>
  );
}

function Option({
  categoryId,
  item,
  price,
}: {
  categoryId: string;
  item: MenuItem;
  price: Price;
}) {
  const { qtyOf, add, inc, dec } = useCart();
  const key = `${categoryId}|${item.name}|${price.label ?? ""}`;
  const qty = qtyOf(key);
  const what = price.label ? `${item.name} (${price.label})` : item.name;

  return (
    <div className="flex flex-col items-start gap-1">
      {price.label && (
        <span className="text-[10px] font-semibold uppercase tracking-wide text-white/50">
          {price.label}
        </span>
      )}
      {qty === 0 ? (
        <button
          type="button"
          onClick={() =>
            add({ key, name: item.name, label: price.label, price: price.amount })
          }
          aria-label={`Add ${what} to cart, ₹${price.amount}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow px-3 py-1.5 text-sm font-bold text-brand-charcoal transition hover:brightness-95 active:scale-95"
        >
          ₹{price.amount} <Plus size={14} />
        </button>
      ) : (
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-1.5 py-1 text-brand-charcoal">
          <button
            type="button"
            onClick={() => dec(key)}
            aria-label={`Remove one ${what}`}
            className="rounded-full p-1 hover:bg-black/10"
          >
            <Minus size={14} />
          </button>
          <span className="min-w-4 text-center text-sm font-bold">{qty}</span>
          <button
            type="button"
            onClick={() => inc(key)}
            aria-label={`Add one more ${what}`}
            className="rounded-full p-1 hover:bg-black/10"
          >
            <Plus size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function Row({
  category,
  item,
  index,
}: {
  category: MenuCategory;
  item: MenuItem;
  index: number;
}) {
  return (
    <li style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }} className="group relative flex animate-fade-up items-start gap-3 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.12] via-white/[0.065] to-white/[0.025] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:from-white/[0.16] hover:shadow-[0_12px_36px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.2)]">
      {!category.hideDiet && <VegDot veg={item.veg} />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold text-white">{item.name}</h4>
          {item.isNew && (
            <span className="inline-flex items-center gap-1 rounded bg-brand-yellow px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-charcoal">
              <Sparkles size={10} /> New
            </span>
          )}
          {item.best && (
            <span className="inline-flex items-center gap-1 rounded bg-brand-red px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
              <Flame size={10} /> Best seller
            </span>
          )}
          {item.recommended && (
            <span className="inline-flex items-center gap-1 rounded bg-brand-red px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
              <Star size={10} /> Recommended
            </span>
          )}
        </div>
        {item.note && (
          <p className="mt-1 text-xs leading-relaxed text-white/60">
            {item.note}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
          {item.prices.map((pr, i) => (
            <Option
              key={`${pr.label ?? ""}-${i}`}
              categoryId={category.id}
              item={item}
              price={pr}
            />
          ))}
        </div>
      </div>
    </li>
  );
}

/** Full-page photo shown behind the menu for each category (momos has none yet). */
const BG_PHOTOS: Record<string, string> = {
  crispy: "/menu-bg/crispy.webp",
  burgers: "/menu-bg/burgers.webp",
  pizza: "/menu-bg/pizza.webp",
  wraps: "/menu-bg/wraps.webp",
  fries: "/menu-bg/fries.webp",
  meals: "/menu-bg/meals.webp",
  buckets: "/menu-bg/buckets.webp",
  sandwich: "/menu-bg/sandwich.webp",
  shakes: "/menu-bg/shakes.webp",
  dips: "/menu-bg/dips.webp",
};

export default function MenuBrowser() {
  const [active, setActive] = useState(MENU[0].id);
  const [seen, setSeen] = useState<string[]>([MENU[0].id]);

  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    if (requestedCategory && MENU.some((item) => item.id === requestedCategory)) {
      setActive(requestedCategory);
    }
  }, []);
  useEffect(() => {
    setSeen((s) => (s.includes(active) ? s : [...s, active]));
  }, [active]);
  const category = MENU.find((c) => c.id === active) ?? MENU[0];

  return (
    <section className="pb-28 sm:pb-16">
      {/* Category photo behind the whole page, cross-fades when the tab changes */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        {seen.map(
          (id) =>
            BG_PHOTOS[id] && (
              <div
                key={id}
                className={`absolute inset-0 bg-cover bg-center transition-opacity duration-500 ${
                  id === active ? "opacity-100" : "opacity-0"
                }`}
                style={{ backgroundImage: `url(${BG_PHOTOS[id]})` }}
              />
            ),
        )}
        <div className="absolute inset-0 bg-brand-charcoal/80" />
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <div className="pt-6 text-center">
          <h1 className="section-title text-brand-yellow">Full Menu</h1>
          <p className="mt-1 text-sm text-white/60">
            Prices in ₹. Tap + to add, then send your order on WhatsApp.
          </p>
        </div>
      </div>

      <div className="sticky top-[72px] z-30 mt-4 bg-brand-charcoal/80 py-3 backdrop-blur sm:top-20">
        <div
          role="tablist"
          aria-label="Menu categories"
          className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 sm:flex-wrap sm:justify-center sm:overflow-visible"
        >
          {MENU.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={active === c.id}
              onClick={() => setActive(c.id)}
              className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === c.id
                  ? "bg-brand-yellow text-brand-charcoal"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {c.emoji === "bucket" ? (
                <BucketIcon className="-my-1 mr-1.5 h-7 w-auto" />
              ) : c.emoji === "burger" ? (
                <Image
                  src="/burger.webp"
                  alt=""
                  width={600}
                  height={609}
                  className="-my-1 mr-1.5 h-7 w-auto"
                />
              ) : (
                <span className="mr-1" aria-hidden>
                  {c.emoji}
                </span>
              )}
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <div role="tabpanel" className="mt-4 space-y-8">
          {category.groups.map((g, i) => (
            <div key={g.title ?? i}>
              {g.title && (
                <h2 className="mb-3 font-display text-2xl uppercase tracking-wide text-brand-yellow">
                  {g.title}
                </h2>
              )}
              <ul className="grid gap-3 md:grid-cols-2">
                {g.items.map((item, idx) => (
                  <Row key={item.name} category={category} item={item} index={idx} />
                ))}
              </ul>
            </div>
          ))}
          {category.footnote && (
            <p className="rounded-lg bg-brand-yellow/10 p-3 text-center text-sm text-brand-yellow">
              {category.footnote}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
