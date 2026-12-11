import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import MenuBrowser from "@/components/MenuBrowser";
import CartBar from "@/components/CartBar";
import Footer from "@/components/Footer";
import OfferBanner from "@/components/OfferBanner";
import { getContent } from "@/lib/content-store";

export const metadata: Metadata = {
  title: "Full Menu & Order Online | Chicken Albax Mumbra",
  description:
    "Full Chicken Albax menu with prices: crispy chicken, burgers, pizza, wraps, shawarma, fries, momos, meals, shakes and dips. Add to cart and send your order on WhatsApp.",
  alternates: { canonical: "/menu" },
  openGraph: {
    title: "Full Menu & Order Online | Chicken Albax",
    description:
      "Add your favourites to the cart and send your order to Chicken Albax, Mumbra on WhatsApp.",
    type: "website",
    locale: "en_IN",
    siteName: "Chicken Albax",
  },
};

export default async function MenuPage() {
  const { menu, banner } = await getContent();
  return (
    <>
      <Navbar />
      <main className="pt-[72px] sm:pt-20">
        <OfferBanner banner={banner} />
        <MenuBrowser menu={menu} />
      </main>
      <Footer />
      <CartBar />
    </>
  );
}
