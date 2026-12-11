import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Chicken Albax",
    short_name: "Albax",
    description: "Crispy fried chicken, burgers & wraps in Mumbra. Order on WhatsApp.",
    start_url: "/menu",
    scope: "/",
    id: "/menu",
    lang: "en-IN",
    orientation: "portrait",
    categories: ["food", "shopping"],
    display: "standalone",
    background_color: "#1F1F1F",
    theme_color: "#D62828",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
