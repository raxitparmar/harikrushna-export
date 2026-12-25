"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Anchor,
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Globe2,
  Microscope,
  PackageCheck,
  PlayCircle,
  Ship,
  Sprout,
  Truck,
} from "lucide-react";

import company from "@/data/company.json";
import processSteps from "@/data/process.json";
import quality from "@/data/quality.json";
import { afterSplash } from "@/lib/splash";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CHAPTER_WINDOWS, TRACKER_STOPS } from "./timeline";

const Scene = dynamic(() => import("./scene"), { ssr: false });

const highlights = [
  { icon: Sprout, title: "Rooted in Purity", text: "Handpicked from the finest farms." },
  { icon: BadgeCheck, title: "Certified Excellence", text: "APEDA & FSSAI certified standards." },
  { icon: Globe2, title: "Global Delivery", text: "Fast, reliable air and sea logistics." },
];

const step = (n: number) => processSteps.find((s) => s.step === n)!;
const verification = quality.pillars.find((p) => p.id === "verification")!;

type Chapter = {
  id: keyof typeof CHAPTER_WINDOWS;
  n: string;
  icon: typeof Truck;
  eyebrow: string;
  title: string;
  text: string;
  chips?: string[];
  stats?: { value: string; label: string }[];
  side: "left" | "right";
};

const CHAPTERS: Chapter[] = [
  {
    id: "source",
    n: "01",
    icon: PackageCheck,
    eyebrow: "Sourcing & Packing",
    title: "Handpicked at the source, packed to your specification.",
    text: step(4).description,
    chips: ["Bulk bags", "Retail packs", "Private label"],
    side: "right",
  },
  {
    id: "verify",
    n: "02",
    icon: Microscope,
    eyebrow: "Quality Verification",
    title: "Every consignment verified before dispatch.",
    text: verification.description,
    stats: quality.commitments.filter((c) => c.value === "100%" || c.value === "3-stage"),
    side: "left",
  },
  {
    id: "road",
    n: "03",
    icon: Truck,
    eyebrow: "On the Road",
    title: "From Halvad, Gujarat — sealed, coded and on its way.",
    text: "Dispatched from Gomti Industrial Park on the Halvad–Morbi Highway, with batch coding for full traceability.",
    side: "right",
  },
  {
    id: "port",
    n: "04",
    icon: Anchor,
    eyebrow: "Shipment",
    title: "Stuffed, documented and customs-cleared.",
    text: step(7).description,
    chips: ["Container stuffing", "Export documentation", "Customs clearance"],
    side: "left",
  },
  {
    id: "ocean",
    n: "05",
    icon: Ship,
    eyebrow: "Delivery",
    title: "Across the oceans — by sea and by air.",
    text: step(8).description,
    chips: company.services.filter((s) => ["bulk-container", "mix-container", "air-cargo"].includes(s.id)).map((s) => s.title),
    side: "right",
  },
];

function useWindow(progress: MotionValue<number>, id: keyof typeof CHAPTER_WINDOWS) {
  const [a, b, c, d] = CHAPTER_WINDOWS[id];
  const opacity = useTransform(progress, [a, b, c, d], [0, 1, 1, 0]);
  const y = useTransform(progress, [a, b, c, d], [28, 0, 0, -28]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.6 ? "auto" : "none"));
  return { opacity, y, pointerEvents };
}

function ChapterCard({ chapter, progress }: { chapter: Chapter; progress: MotionValue<number> }) {
  const style = useWindow(progress, chapter.id);
  const Icon = chapter.icon;
  return (
    // The wrapper places the card (centred below the navbar) and the inner element animates it:
    // framer writes the whole transform, so a translate utility on the same element would be lost.
    <div
      className={cn(
        "pointer-events-none absolute inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-20 mx-auto max-w-xl wide:inset-x-auto wide:bottom-0 wide:top-16 wide:lg:top-20 wide:flex wide:w-[26rem] wide:items-center wide:lg:w-[28rem]",
        chapter.side === "left" ? "wide:left-8 wide:lg:left-[max(2rem,calc((100vw-88rem)/2+2rem))]" : "wide:right-24 wide:lg:right-[max(6rem,calc((100vw-88rem)/2+2rem))]",
      )}
    >
      <motion.div style={style} className="relative w-full overflow-hidden rounded-3xl border border-white/60 bg-white/[0.86] p-6 shadow-[0_24px_60px_-20px_rgba(8,40,24,0.35)] backdrop-blur-xl sm:p-7">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy-700 via-ocean-500 to-emerald-500" />
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ocean-700">
            <span className="grid size-8 place-items-center rounded-xl bg-navy-900 text-white">
              <Icon className="size-4" />
            </span>
            {chapter.eyebrow}
          </span>
          <span className="font-display text-sm font-semibold tabular-nums text-muted-foreground">
            {chapter.n}
            <span className="text-muted-foreground/50"> / 05</span>
          </span>
        </div>
        <h2 className="mt-4 font-display text-2xl/[1.15] font-semibold tracking-tight text-foreground sm:text-[1.7rem]/[1.15]">
          {chapter.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">{chapter.text}</p>
        {chapter.chips && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {chapter.chips.map((c) => (
              <li key={c} className="rounded-full border border-ocean/20 bg-ocean/5 px-3 py-1 text-xs font-medium text-ocean-800">
                {c}
              </li>
            ))}
          </ul>
        )}
        {chapter.stats && (
          <dl className="mt-5 grid grid-cols-2 gap-3">
            {chapter.stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-secondary/70 p-3">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-semibold tracking-tight text-navy-900">{s.value}</dd>
                <dd className="mt-0.5 text-xs leading-snug text-muted-foreground">{s.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </motion.div>
    </div>
  );
}

function HeroCopy({ progress }: { progress: MotionValue<number> }) {
  const [, , c, d] = CHAPTER_WINDOWS.hero;
  const opacity = useTransform(progress, [c, d], [1, 0]);
  const y = useTransform(progress, [0, d], [0, -60]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div style={{ opacity, y, pointerEvents }} className="absolute inset-0 z-20">
      {/* readability wash behind the copy; runs past the bottom, as the whole block drifts up 60px.
          Kept as light as the text allows, so the scene isn't veiled. */}
      <div className="absolute inset-x-0 top-0 h-[66%] bg-gradient-to-b from-white/90 via-white/75 via-55% to-transparent wide:-bottom-16 wide:left-0 wide:right-auto wide:h-auto wide:w-[60%] wide:bg-gradient-to-r wide:from-white/[0.92] wide:via-white/[0.68] wide:via-50% wide:to-transparent" />
      <div className="container-wide relative flex h-full flex-col pt-[6.5rem] wide:justify-center wide:pt-20 wide:lg:pt-28 short:!pt-24">
        <div className="max-w-xl lg:max-w-2xl">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="eyebrow"
          >
            <span className="inline-block h-px w-8 bg-ocean-500/70" />
            Global Agricultural Exports
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18 }}
            className="mt-4 font-display text-[2.35rem]/[1.1] font-semibold tracking-tight text-foreground sm:text-5xl/[1.1] md:text-6xl/[1.1] lg:text-[4.15rem]/[1.1] short:!text-[3.5rem]/[1.08]"
          >
            Nurtured by Nature,
            <br className="hidden sm:block" /> Delivered to the <span className="text-gradient">World.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.26 }}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg short:!mt-4"
          >
            Bringing the finest flavors, rich heritage, and premium agricultural produce of India straight to your
            doorstep—with unmatched quality and global trust.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.34 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center short:!mt-6"
          >
            <Button asChild variant="ocean" size="lg" className="w-full sm:w-auto">
              <Link href="/products">
                Explore Products
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full bg-white/70 backdrop-blur sm:w-auto">
              <Link href="/contact?type=quote">
                <PlayCircle className="size-4" />
                Get a Quote
              </Link>
            </Button>
          </motion.div>
          <motion.ul
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42 }}
            className="mt-9 hidden gap-6 sm:grid sm:grid-cols-3 short:!mt-6"
          >
            {highlights.map((item) => (
              <li key={item.title}>
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <item.icon className="size-4 shrink-0 text-emerald" />
                  {item.title}
                </div>
                <p className="mt-1 text-sm leading-snug text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </motion.div>
  );
}

function FinalCard({ progress }: { progress: MotionValue<number> }) {
  const style = useWindow(progress, "world");
  return (
    <motion.div style={style} className="absolute inset-x-4 top-[18%] z-20 mx-auto max-w-2xl text-center md:top-[22%]">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-ocean-700 backdrop-blur">
        <BadgeCheck className="size-4 text-emerald" />
        {company.motto}
      </span>
      <h2 className="mt-5 font-display text-3xl/[1.12] font-semibold tracking-tight text-navy-950 drop-shadow-[0_1px_12px_rgba(255,255,255,0.75)] sm:text-4xl/[1.12] md:text-5xl/[1.1]">
        From Halvad to importers, distributors and retail chains worldwide.
      </h2>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild variant="ocean" size="lg" className="w-full sm:w-auto">
          <Link href="/contact?type=quote">
            Request an Export Quote
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="w-full bg-white/80 backdrop-blur sm:w-auto">
          <Link href="/products">Explore Products</Link>
        </Button>
      </div>
    </motion.div>
  );
}

function Tracker({ progress, sectionRef }: { progress: MotionValue<number>; sectionRef: React.RefObject<HTMLElement | null> }) {
  const [active, setActive] = useState(-1);
  const visible = useTransform(progress, [0.04, 0.08, 0.86, 0.9], [0, 1, 1, 0]);
  const fill = useTransform(progress, [0.07, 0.84], [0, 1]);
  useMotionValueEvent(progress, "change", (v) => {
    let idx = -1;
    TRACKER_STOPS.forEach((s, i) => {
      if (v >= s.p - 0.07) idx = i;
    });
    if (v > 0.88) idx = TRACKER_STOPS.length;
    setActive(idx);
  });
  const go = (p: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * p, behavior: "smooth" });
  };
  const icons = [PackageCheck, Microscope, Truck, Anchor, Ship];
  return (
    <motion.nav
      aria-label="Shipment journey"
      style={{ opacity: visible }}
      className="absolute right-5 top-1/2 z-30 hidden -translate-y-1/2 md:block lg:right-8"
    >
      <div className="relative flex flex-col gap-5 rounded-full border border-white/60 bg-white/70 px-2.5 py-4 shadow-soft backdrop-blur-xl">
        <div className="absolute bottom-6 left-1/2 top-6 w-px -translate-x-1/2 bg-border" />
        <motion.div style={{ scaleY: fill }} className="absolute bottom-6 left-1/2 top-6 w-px origin-top -translate-x-1/2 bg-gradient-to-b from-ocean to-emerald" />
        {TRACKER_STOPS.map((s, i) => {
          const Icon = icons[i];
          const on = i <= active;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => go(s.p)}
              className="group relative grid size-9 place-items-center"
              aria-label={`Jump to ${s.label}`}
            >
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full border transition-all duration-500",
                  on ? "border-navy-900 bg-navy-900 text-white" : "border-border bg-white text-muted-foreground",
                  i === active && "ring-4 ring-ocean/20",
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="pointer-events-none absolute right-12 whitespace-nowrap rounded-full bg-navy-950 px-2.5 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                {s.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
}

function ProgressBar({ progress }: { progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, [0, 1], [0, 1]);
  const opacity = useTransform(progress, [0.02, 0.06, 0.95, 1], [0, 1, 1, 0]);
  return (
    <motion.div style={{ opacity }} className="absolute inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+2.5rem)] z-30 md:hidden">
      <div className="h-1 overflow-hidden rounded-full bg-white/60 backdrop-blur">
        <motion.div style={{ scaleX }} className="h-full origin-left rounded-full bg-gradient-to-r from-ocean to-emerald" />
      </div>
    </motion.div>
  );
}

function ScrollHint({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.025], [1, 0]);
  return (
    <motion.div style={{ opacity }} className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/75 px-4 py-2 text-xs font-semibold text-navy-900 shadow-soft backdrop-blur">
        Scroll to follow your shipment
        <ChevronDown className="size-4 animate-bounce text-emerald" />
      </span>
    </motion.div>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);

  // Fetch the 3D code straight away, but leave building the scene until the entry splash is
  // lifting: it needs the main thread and GPU, and would stall the logo animation.
  useEffect(() => {
    void import("./scene");
    return afterSplash(() => setWebgl(hasWebGL()));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const endFade = useTransform(scrollYProgress, [0.94, 1], [0, 1]);

  return (
    <section id="journey" ref={ref} aria-label="From Halvad to the world" className="relative h-[600vh] bg-[#eaf3f8] md:h-[700vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Still of the opening 3D frame: the scene fades in over it once drawn, and without WebGL it
            simply stays. Cropped around the camera's subject (sx 0.17 / sy -0.2 at p = 0 in
            timeline.ts), so the two line up. Re-capture both files if the opening shot changes. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#9fcdef] via-[#d8ebf7] to-[#f7ead7]" aria-hidden>
          <picture>
            <source media="(max-aspect-ratio: 21/20)" srcSet="/images/journey/opening-tall.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/journey/opening-wide.webp"
              alt=""
              className="absolute inset-0 size-full object-cover object-[67%_50%] [@media(max-aspect-ratio:21/20)]:object-[50%_70%]"
            />
          </picture>
        </div>

        {webgl && <Scene progress={scrollYProgress} active={inView} calm={!!reduced} />}
        {/* soft lens vignette (CSS — costs nothing on the GPU) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_120%_95%_at_50%_45%,transparent_55%,rgba(18,28,20,0.28)_100%)]"
        />

        <HeroCopy progress={scrollYProgress} />
        {CHAPTERS.map((c) => (
          <ChapterCard key={c.id} chapter={c} progress={scrollYProgress} />
        ))}
        <FinalCard progress={scrollYProgress} />
        <Tracker progress={scrollYProgress} sectionRef={ref} />
        <ProgressBar progress={scrollYProgress} />
        <ScrollHint progress={scrollYProgress} />
        <motion.div style={{ opacity: endFade }} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/3 bg-gradient-to-b from-transparent to-background" />
      </div>
    </section>
  );
}
