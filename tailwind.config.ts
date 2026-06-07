import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/sections/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        storm: {
          950: "#080b12",
          900: "#0d121c",
          800: "#141b29",
          700: "#1e2840",
          600: "#2b3a5c",
          500: "#3d5180",
          400: "#5a72a8",
          300: "#8aa0cc",
        },
        iron: {
          950: "#0a0a0c",
          900: "#121317",
          800: "#1c1e24",
          700: "#2a2d36",
          600: "#3c4049",
          500: "#565b66",
          400: "#7b818d",
          300: "#a6abb5",
          200: "#d2d5db",
          100: "#eceef1",
        },
        sun: {
          50: "#fff8ec",
          100: "#ffeecb",
          200: "#ffdb93",
          300: "#ffc153",
          400: "#ffa724",
          500: "#f4870b",
          600: "#d96a04",
          700: "#b44f08",
          800: "#923f0e",
          900: "#78350f",
        },
        ember: "#ff6a2b",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      fontSize: {
        "display-xl": ["clamp(3rem, 9vw, 8.5rem)", { lineHeight: "0.95", letterSpacing: "-0.03em" }],
        "display-lg": ["clamp(2.5rem, 6vw, 5.5rem)", { lineHeight: "1", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(2rem, 4.5vw, 3.75rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        "display-sm": ["clamp(1.5rem, 3vw, 2.5rem)", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
      },
      boxShadow: {
        lift: "0 24px 60px -20px rgba(0,0,0,0.55)",
        "lift-warm": "0 24px 70px -20px rgba(244,135,11,0.35)",
        ring: "0 0 0 1px rgba(255,255,255,0.06)",
      },
      backgroundImage: {
        "storm-grad": "linear-gradient(180deg, #080b12 0%, #141b29 60%, #1e2840 100%)",
        "sun-grad": "linear-gradient(180deg, #78350f 0%, #d96a04 45%, #ffc153 100%)",
        "dawn-grad": "linear-gradient(180deg, #141b29 0%, #5a72a8 35%, #ffc153 75%, #fff8ec 100%)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.6)", opacity: "0.7" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        aurora: {
          "0%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(40px,-30px,0) scale(1.15)" },
          "100%": { transform: "translate3d(0,0,0) scale(1)" },
        },
        grain: {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "-160px 160px" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        "pulse-ring": "pulse-ring 3s ease-out infinite",
        "fade-up": "fade-up 0.8s cubic-bezier(0.16,1,0.3,1) forwards",
        shimmer: "shimmer 2.5s linear infinite",
        aurora: "aurora 18s ease-in-out infinite",
        "aurora-slow": "aurora 26s ease-in-out infinite",
        grain: "grain 0.5s steps(4) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
