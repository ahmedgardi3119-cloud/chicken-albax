# Chicken Albax

Official website for **Chicken Albax**, a fast-food restaurant in Mumbra, Thane serving crispy fried chicken, burgers, wraps, shawarma, loaded fries and the Special Albax Platter.

- **Address:** Shop no. 10, Building no. 1, Central Heights, MM Valley Road, opposite Central Empire, beside Mumbra Kabrastan, Kausa, Mumbra, Thane, Maharashtra 400612
- **Hours:** 4:00 PM – 12:00 AM, Monday to Sunday
- **Phone:** +91 99870 16877
- **Price range:** ₹400 – ₹600 for two

## Features

- Mobile-first, fully responsive design in red / yellow / charcoal
- Hero with **Order Now** (tap-to-call) and **View Menu** CTAs
- Live Open / Closed badge (IST)
- Menu highlights grid on the home page; full tabbed menu (11 categories) on its own /menu page with veg markers
- Add-to-cart and one-tap order to WhatsApp (message is prefilled with items and total)
- About, hours and address section
- Contact section with WhatsApp, Instagram, email and embedded Google Map
- SEO metadata and schema.org structured data
- Menu search, "Veg only" filter, sold-out dishes and optional dish photos
- Cart with Delivery / Pickup, coupon codes (checked on the server), optional UPI payment link, order history and "Reorder last order"
- Delivery by distance, measured automatically on the map (straight line from the shop, default point in Admin → Settings → Delivery zones). Defaults: free delivery up to 3 km; 3-5 km minimum order ₹300; 5-8 km minimum ₹700; 8-10 km minimum ₹1200; no delivery beyond 10 km. The cart finds the customer's distance from their shared location (GPS) or from the address they type (OpenStreetMap search), shows the zone and keeps the order button locked until the minimum is met. The WhatsApp message carries the distance and a map link. Pickup has no minimum.
- Hindi / English toggle for the main customer screens
- Installable as an app (PWA)
- **Admin panel at `/admin`** (password protected, left sidebar):
  - Dashboard: orders and sales today, last 7 days, daily totals, most ordered dishes
  - Orders list grouped by day with call / WhatsApp buttons
  - Sold-out toggles, full menu editor (tabs, dishes, prices, photos), home page highlights
  - Offer banner, coupon codes, reviews, business settings (phone, hours, delivery text and areas, UPI ID) and password change

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router) and React 19
- TypeScript
- [Tailwind CSS 3](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) icons
- Deployed on [Vercel](https://vercel.com/)

## Project Structure

```text
chicken-albax/
├── public/
│   ├── logo.webp        # full Chicken Albax logo (navbar badge and bucket)
│   ├── logo-full.webp   # full logo, transparent background (navbar and footer)
│   ├── platter.webp     # Al-Baik Special Platter photo, transparent background
│   ├── hero-logo.webp   # circle logo shown in the hero, links to /menu
│   ├── hero.mp4         # looping hero background video (muted, 960p, about 0.5 MB)
│   ├── hero-poster.webp # first frame shown while the video loads
│   ├── burger.webp      # crispy chicken burger photo, transparent background
│   └── mascot.webp      # chicken mascot cut-out (hero yellow circle)
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── menu/page.tsx    # full menu + cart + WhatsApp order
│   │   ├── globals.css
│   │   ├── icon.png         # favicon (chicken mascot from the logo)
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Hero.tsx
│   │   ├── OpenStatus.tsx
│   │   ├── Highlights.tsx   # home page highlight cards
│   │   ├── MenuBrowser.tsx  # full menu with add-to-cart
│   │   ├── CartBar.tsx      # cart drawer and WhatsApp order button
│   │   ├── BucketIcon.tsx   # black paper bucket with the logo
│   │   ├── About.tsx
│   │   ├── Contact.tsx
│   │   └── Footer.tsx
│   ├── context/
│   │   └── CartContext.tsx  # cart state (saved in the browser)
│   └── data/
│       ├── site.ts      # phone, address, hours, links
│       └── menu.ts      # full menu and prices
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── PRD.md
├── README.md
└── LICENSE
```

## Installation

Requires **Node.js 18.18+** (Node 20 LTS recommended).

```bash
git clone https://github.com/YOUR_USERNAME/chicken-albax.git
cd chicken-albax
npm install
```

## Run Locally

```bash
npm run dev
```

Open <http://localhost:3000>.

Production build check:

```bash
npm run build
npm start
```

## Admin Panel Setup

The admin edits are saved to [Vercel Blob](https://vercel.com/docs/storage/vercel-blob), so the project needs these environment variables on Vercel:

| Variable | Purpose |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Created automatically when a Blob store is connected to the project |
| `ADMIN_PASSWORD` | First admin password (it can be changed later in Admin → Settings) |
| `ADMIN_SECRET` | Long random string used to sign the login cookie |

Without these the site still shows the default menu from `src/data/menu.ts`. Customer orders are also recorded in Blob (for the admin Orders list); the order itself is always sent on WhatsApp. Optional: enable **Analytics** in the Vercel project to see visitor numbers (the site already includes the script).

## Updating Content

- Phone, address, hours, social links: `src/data/site.ts`
- Menu items and prices: `src/data/menu.ts`
- Logo: the navbar uses `public/logo-full.webp` (full logo with TM, transparent background). `public/logo.webp` is used on the bucket, the favicon is `src/app/icon.png` and the hero chicken is `public/mascot.webp` (transparent cut-outs of the same logo).

## Deployment on Vercel

1. Push this repo to GitHub (see below).
2. Go to <https://vercel.com/new> and sign in with GitHub.
3. Click **Import** next to `chicken-albax`.
4. Leave the defaults (Framework: **Next.js**, build command `next build`) and click **Deploy**.
5. In about a minute the site is live at `https://chicken-albax.vercel.app` (or a similar URL).
6. Every push to `main` redeploys automatically. Add a custom domain under **Project → Settings → Domains**.

Or via CLI:

```bash
npm i -g vercel
vercel --prod
```

## Push to GitHub

```bash
cd chicken-albax
git init
git add .
git commit -m "Initial commit: Chicken Albax website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/chicken-albax.git
git push -u origin main
```

## License

[MIT](./LICENSE)
