/** @type {import('next').NextConfig} */
// Files keep their names when replaced, so cache for a day and revalidate
// in the background instead of "immutable".
const cache = [
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/uploads/**" },
    ],
  },
  async headers() {
    return [
      { source: "/hl/:path*", headers: cache },
      { source: "/menu-bg/:path*", headers: cache },
      { source: "/hero.mp4", headers: cache },
      { source: "/og.jpg", headers: cache },
    ];
  },
};

module.exports = nextConfig;
