import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, Phone, Truck } from "lucide-react";
import OpenStatus from "./OpenStatus";
import OfferBanner from "./OfferBanner";
import { getContent } from "@/lib/content-store";
import { T } from "@/context/LangContext";
import { deliveryHeadline } from "@/lib/delivery";

export default async function Hero() {
  const { settings, banner } = await getContent();
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-brand-charcoal pt-24 pb-16 sm:pt-32 sm:pb-24"
    >
      <video
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
        style={{
          transform:
            "translate3d(0, min(calc(var(--sy, 0) * 0.2px), 32px), 0) scale(1.1)",
        }}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero-poster.webp"
      >
        <source src="/hero.mp4" type="video/mp4" />
      </video>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/75 via-black/65 to-black/55"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 animate-drift rounded-full bg-brand-yellow/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-black/25 blur-3xl"
      />

      <div className="relative pb-6">
        <OfferBanner banner={banner} />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
        <div>
          <div className="animate-fade-up">
            <OpenStatus />
          </div>
          <h1 className="mt-4 font-display text-6xl uppercase leading-[0.95] sm:text-7xl lg:text-8xl">
            <span className="inline-block translate-y-[0.14em]">
              <span
                className="inline-block animate-fade-up"
                style={{ animationDelay: "150ms" }}
              >
                Crispy.
              </span>
            </span>
            <br />
            <span
              className="inline-block animate-fade-up font-script text-brand-yellow normal-case leading-[1.2] tracking-normal"
              style={{ animationDelay: "350ms" }}
            >
              Juicy.
            </span>
            <br />
            <span
              className="inline-block animate-fade-up"
              style={{ animationDelay: "550ms" }}
            >
              Albax.
            </span>
          </h1>
          <p
            className="mt-5 max-w-md animate-fade-up text-base text-white/90 sm:text-lg"
            style={{ animationDelay: "750ms" }}
          >
            <T
              en="Crispy fried chicken, stacked burgers, loaded fries and the famous Chicken Cheeza, freshly made in Mumbra every evening."
              hi="क्रिस्पी फ्राइड चिकन, भरे हुए बर्गर, लोडेड फ्राइज़ और मशहूर चिकन चीज़ा, मुंब्रा में हर शाम ताज़ा बनता है।"
            />
          </p>

          <div
            className="mt-7 flex animate-fade-up flex-wrap gap-3"
            style={{ animationDelay: "900ms" }}
          >
            <a href={`tel:${settings.phoneTel}`} className="btn btn-yellow">
              <Phone size={18} /> <T en="Order Now" hi="ऑर्डर करें" />
            </a>
            <Link href="/menu" className="btn btn-outline">
              <T en="View Menu" hi="मेन्यू देखें" />
            </Link>
          </div>

          <ul
            className="mt-8 flex animate-fade-up flex-wrap gap-x-6 gap-y-2 text-sm text-white/90"
            style={{ animationDelay: "1050ms" }}
          >
            <li className="flex items-center gap-2">
              <Clock size={16} className="text-brand-yellow" />
              {settings.hours}
              {settings.days === "Monday to Sunday" ? ", daily" : ` · ${settings.days}`}
            </li>
            <li className="flex items-center gap-2">
              <Truck size={16} className="text-brand-yellow" />
              {deliveryHeadline(settings.deliveryZones)}
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} className="text-brand-yellow" />
              Kausa, Mumbra
            </li>
          </ul>
        </div>

        <div
          className="relative mx-auto flex w-full max-w-sm items-center justify-center will-change-transform"
          style={{ transform: "translate3d(0, calc(var(--sy, 0) * -0.08px), 0)" }}
        >
          <div className="animate-pop-in" style={{ animationDelay: "300ms" }}>
          <Link
            href="/menu"
            aria-label="Open the full menu and order online"
            className="block text-center transition duration-300 hover:scale-105 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow active:scale-95"
          >
            <Image
              src="/hero-logo.webp"
              alt="Chicken Albax mascot. Tap to see the full menu and order."
              width={1020}
              height={1020}
              unoptimized
              priority
              className="h-auto w-64 animate-float drop-shadow-[0_10px_16px_rgba(0,0,0,0.35)] sm:w-80"
            />
            <span className="mx-auto mt-4 flex w-fit animate-pulse-ring items-center gap-2 rounded-full border-2 border-black bg-brand-yellow px-5 py-2 text-sm font-extrabold uppercase tracking-wide text-black shadow-card sm:text-base">
              <T en="Tap for Full Menu & Order" hi="पूरा मेन्यू देखें और ऑर्डर करें" /> <span aria-hidden="true">&rarr;</span>
            </span>
          </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
