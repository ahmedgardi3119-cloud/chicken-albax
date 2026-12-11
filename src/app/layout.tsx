import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Lobster, Poppins } from "next/font/google";
import ScrollEffects from "@/components/ScrollEffects";
import { CartProvider } from "@/context/CartContext";
import { getContent } from "@/lib/content-store";
import { SiteProvider } from "@/context/SiteContext";
import { LangProvider } from "@/context/LangContext";
import "./globals.css";
import { SITE } from "@/data/site";

const display = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

// same script face as "Chicken" in the logo
const script = Lobster({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
});

const body = Poppins({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: `${SITE.name} | Crispy Fried Chicken, Burgers & Wraps in Mumbra`,
  description: SITE.description,
  applicationName: "Chicken Albax",
  metadataBase: new URL("https://chicken-albax.vercel.app"),
  alternates: { canonical: "/" },
  verification: {
    google: "ijI2dGum0uld81gX4kWnBSm0ld3M6J_nGJ_JHBQMxfk",
  },
  robots: { index: true, follow: true },
  keywords: [
    "Chicken Albax Mumbra",
    "Chicken Albax",
    "fried chicken Mumbra",
    "fast food Mumbra",
    "chicken burger Kausa",
    "chizza",
    "shawarma Mumbra",
    "Thane restaurant",
  ],
  openGraph: {
    title: `${SITE.name} - Mumbra`,
    description: SITE.description,
    type: "website",
    locale: "en_IN",
    siteName: SITE.name,
    url: "/",
    images: [
      { url: "/og.jpg", width: 1200, height: 630, alt: "Chicken Albax - crispy fried chicken in Mumbra" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} - Mumbra`,
    description: SITE.description,
    images: ["/og.jpg"],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1F1F1F",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FastFoodRestaurant",
  name: SITE.name,
  url: "https://chicken-albax.vercel.app/",
  image: "https://chicken-albax.vercel.app/og.jpg",
  logo: "https://chicken-albax.vercel.app/logo.webp",
  hasMenu: "https://chicken-albax.vercel.app/menu",
  acceptsReservations: false,
  telephone: SITE.phoneTel,
  email: SITE.email,
  priceRange: "₹400-₹600",
  servesCuisine: ["Fast Food", "Fried Chicken", "Burgers", "Wraps"],
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "Shop no. 10, Building no. 1, Central Heights, MM Valley Road, opposite Central Empire, beside Mumbra Kabrastan, Kausa",
    addressLocality: "Mumbra, Thane",
    addressRegion: "Maharashtra",
    postalCode: "400612",
    addressCountry: "IN",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "16:00",
      closes: "23:59",
    },
  ],
  sameAs: [SITE.instagram],
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Chicken Albax",
  alternateName: ["Chicken Albax Mumbra"],
  url: "https://chicken-albax.vercel.app/",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { menu, settings } = await getContent();
  const pad = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
  const ld = {
    ...jsonLd,
    telephone: settings.phoneTel,
    openingHoursSpecification: [
      {
        ...jsonLd.openingHoursSpecification[0],
        opens: pad(settings.openHour),
        closes: settings.closeHour === 24 ? "23:59" : pad(settings.closeHour),
      },
    ],
  };
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${script.variable}`}>
      <body className="font-sans">
        <noscript>
          <style>{`.reveal,.reveal .star{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <ScrollEffects />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
        {/* Vercel Web Analytics: collects page views once it is switched on in the Vercel dashboard */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };",
          }}
        />
        <script defer src="/_vercel/insights/script.js" />
        <SiteProvider settings={settings}>
          <LangProvider>
            <CartProvider menu={menu}>{children}</CartProvider>
          </LangProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
