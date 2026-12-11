import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          red: "#D62828",
          "red-dark": "#A91B1B",
          yellow: "#FFC300",
          "yellow-soft": "#FFF4CC",
          charcoal: "#1F1F1F",
          ink: "#2B2B2B",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "none" },
        },
        "pop-in": {
          from: { opacity: "0", transform: "scale(0.8)" },
          to: { opacity: "1", transform: "none" },
        },
        float: {
          "0%,100%": { transform: "translateY(0) rotate(-1.5deg)" },
          "50%": { transform: "translateY(-12px) rotate(1.5deg)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(255,195,0,0.65)" },
          "70%,100%": { boxShadow: "0 0 0 14px rgba(255,195,0,0)" },
        },
        wiggle: {
          "0%,100%": { transform: "rotate(0)" },
          "25%": { transform: "rotate(-8deg) scale(1.08)" },
          "75%": { transform: "rotate(8deg) scale(1.08)" },
        },
        bump: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.18)" },
          "100%": { transform: "scale(1)" },
        },
        shine: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(600%)" },
        },
        nudge: {
          "0%,100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(8px)" },
        },
        drift: {
          "0%,100%": { transform: "translate(0,0)" },
          "50%": { transform: "translate(24px,-18px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.2,0.7,0.2,1) backwards",
        "pop-in": "pop-in 0.9s cubic-bezier(0.2,0.9,0.3,1.2) backwards",
        float: "float 5s ease-in-out infinite",
        marquee: "marquee 28s linear infinite",
        "pulse-ring": "pulse-ring 2s ease-out infinite",
        wiggle: "wiggle 0.6s ease-in-out",
        bump: "bump 0.35s ease-out",
        drift: "drift 9s ease-in-out infinite",
        shine: "shine 0.9s ease-out",
        nudge: "nudge 1.2s ease-in-out infinite",
      },
      boxShadow: {
        card: "0 8px 24px -8px rgba(0,0,0,0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
