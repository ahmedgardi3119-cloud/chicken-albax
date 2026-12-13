import { getContent } from "@/lib/content-store";
import { deliveryHeadline } from "@/lib/delivery";

export default async function Marquee() {
  const { settings } = await getContent();
  const WORDS = [
    "Crispy Chicken",
    "Stacked Burgers",
    "Chicken Cheeza",
    "Loaded Fries",
    deliveryHeadline(settings.deliveryZones),
    `Open ${settings.hours}`,
  ];
  const row = [...WORDS, ...WORDS];
  return (
    <div
      aria-hidden
      className="overflow-hidden border-y-4 border-black bg-brand-yellow py-3 text-brand-charcoal"
    >
      <div className="marquee-track flex w-max animate-marquee whitespace-nowrap">
        {[0, 1].map((n) => (
          <div key={n} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span
                key={`${n}-${i}`}
                className="flex items-center font-display text-2xl uppercase tracking-wide sm:text-3xl"
              >
                {w}
                <span className="mx-5 text-brand-red">&#10022;</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
