import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2rem",
        xl: "2.5rem",
      },
      screens: {
        "2xl": "1360px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Brand tokens — Harikrushna Exports logo palette (forest green + saffron orange)
        // navy = deep forest green (primary/dark surfaces)
        navy: {
          DEFAULT: "hsl(var(--navy))",
          foreground: "hsl(var(--navy-foreground))",
          50: "hsl(140 44% 96%)",
          100: "hsl(142 40% 90%)",
          200: "hsl(143 36% 80%)",
          300: "hsl(145 34% 63%)",
          400: "hsl(146 38% 46%)",
          500: "hsl(147 52% 34%)",
          600: "hsl(148 58% 26%)",
          700: "hsl(149 62% 20%)",
          800: "hsl(150 64% 15%)",
          900: "hsl(151 66% 11%)",
          950: "hsl(153 70% 7%)",
        },
        // ocean = vibrant green (interactive / links / focus)
        ocean: {
          DEFAULT: "hsl(var(--ocean))",
          50: "hsl(142 55% 96%)",
          100: "hsl(143 52% 89%)",
          200: "hsl(144 48% 78%)",
          300: "hsl(146 46% 62%)",
          400: "hsl(147 50% 46%)",
          500: "hsl(149 60% 36%)",
          600: "hsl(150 66% 30%)",
          700: "hsl(152 68% 24%)",
          800: "hsl(154 64% 19%)",
          900: "hsl(156 60% 15%)",
        },
        // emerald = saffron orange (accent / calls-to-action / highlights)
        emerald: {
          DEFAULT: "hsl(var(--emerald))",
          50: "hsl(34 100% 96%)",
          100: "hsl(33 100% 90%)",
          200: "hsl(32 98% 80%)",
          300: "hsl(30 96% 68%)",
          400: "hsl(28 94% 58%)",
          500: "hsl(27 92% 50%)",
          600: "hsl(23 90% 46%)",
          700: "hsl(20 84% 39%)",
          800: "hsl(19 78% 32%)",
          900: "hsl(18 72% 27%)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },
      maxWidth: {
        "8xl": "88rem",
      },
      spacing: {
        "4.5": "1.125rem",
        "13": "3.25rem",
        "18": "4.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px hsl(210 40% 10% / 0.04), 0 8px 24px hsl(210 40% 10% / 0.06)",
        card: "0 1px 3px hsl(210 40% 10% / 0.06), 0 12px 32px -8px hsl(210 40% 20% / 0.12)",
        elevated:
          "0 2px 8px hsl(210 40% 10% / 0.06), 0 24px 48px -12px hsl(210 40% 20% / 0.18)",
        glow: "0 0 0 1px hsl(var(--ocean) / 0.2), 0 8px 40px -8px hsl(var(--ocean) / 0.35)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to right, hsl(210 40% 50% / 0.06) 1px, transparent 1px), linear-gradient(to bottom, hsl(210 40% 50% / 0.06) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(60% 60% at 50% 0%, hsl(var(--ocean) / 0.10) 0%, transparent 70%)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.6" },
          "80%, 100%": { transform: "scale(2.2)", opacity: "0" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "dash-flow": {
          to: { strokeDashoffset: "-1000" },
        },
        // footer compass: the needle sways a few degrees either side of west
        "compass-needle": {
          "0%, 100%": { transform: "rotate(-104deg)" },
          "50%": { transform: "rotate(-96deg)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.25s ease-out",
        "accordion-up": "accordion-up 0.25s ease-out",
        "fade-in": "fade-in 0.6s ease-out both",
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
        "pulse-ring": "pulse-ring 3s cubic-bezier(0.4,0,0.6,1) infinite",
        marquee: "marquee 40s linear infinite",
        "dash-flow": "dash-flow 20s linear infinite",
        "compass-needle": "compass-needle 7s ease-in-out infinite",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    // `on-photo:` — the navbar is transparent at the top of the page; inner pages open on a
    // dark photo banner (PageHero sets data-hero="dark"), so until the bar turns solid on
    // scroll its contents switch to light type. Pure CSS, so it is right on the first paint.
    plugin(({ addVariant }) => {
      addVariant("on-photo", 'body:has([data-hero="dark"]) [data-nav-solid="false"] &');
    }),
    // `wide:` — room for the journey caption beside the 3D subject. Upright tablets are wide enough
    // for `md:` but frame the scene like a phone does (see `wide` in journey/scene.tsx).
    plugin(({ addVariant }) => {
      addVariant("wide", "@media (min-width: 768px) and (min-aspect-ratio: 21/20)");
    }),
    // `short:` — landscape screens with little height (e.g. 1366×768 laptops) where the home hero
    // copy must tighten to fit under the tall navbar. Plugin variants are emitted before the
    // breakpoints, so use it with `!` (e.g. `short:!mt-6`) to beat `lg:` values.
    plugin(({ addVariant }) => {
      addVariant("short", "@media (min-width: 768px) and (max-height: 720px)");
    }),
  ],
};

export default config;
