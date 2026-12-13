"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@/lib/utils";

/** Length of the CSS intro (logo assembly, wordmark, tagline), counted from first paint. */
const INTRO_MS = 2200;
/** Don't wait on slow assets past this (ms since navigation) — the intro still finishes first. */
const MAX_MS = 4500;
const SPRITE = "/splash/logo-layers.webp";
const CURTAIN = { duration: 0.9, ease: [0.76, 0, 0.24, 1] } as const;
const PANEL = "pointer-events-auto absolute inset-x-0 top-0 h-[calc(100%+5rem)] rounded-b-[50%_5rem]";

/**
 * Entry splash, shown once per tab session. The real logo assembles itself — both arcs
 * draw round the ring, the HE letters build up, the sprout and leaves grow, then the mark
 * settles left as "harikrushna Exports" reveals beside it — and the panel lifts away with
 * a deep-green curtain trailing it. The intro is CSS (see `.splash-*` in globals.css) so
 * it plays from the very first paint, before React hydrates; JS only decides when to lift.
 * The logo parts are aligned layers of one sprite (public/splash/logo-layers.webp).
 * Repeat views in the same tab are hidden before paint by the inline script in
 * app/layout.tsx (html[data-splash="off"]).
 */
export function LoadingScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("hk-splash")) {
      setVisible(false);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    // lock scrolling under the splash; keep the scrollbar's gutter so nothing shifts on release
    const unlock = () => {
      root.style.overflow = "";
      root.style.scrollbarGutter = "";
    };
    root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";

    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      sessionStorage.setItem("hk-splash", "1");
      unlock();
      setVisible(false);
    };
    // The CSS intro starts at first paint, so time it from there (performance.now() is ms
    // since navigation). Lift once the page has loaded AND the intro has played.
    const paints = performance.getEntriesByType("paint").map((e) => e.startTime);
    const introEnd = (paints.length ? Math.min(...paints) : performance.now()) + INTRO_MS;
    const until = (t: number) => Math.max(0, t - performance.now());
    const whenLoaded = () => {
      timer = setTimeout(finish, reduced ? 0 : until(introEnd));
    };
    if (document.readyState === "complete") whenLoaded();
    else window.addEventListener("load", whenLoaded, { once: true });
    const cap = setTimeout(finish, reduced ? 0 : until(Math.max(MAX_MS, introEnd)));

    return () => {
      window.removeEventListener("load", whenLoaded);
      clearTimeout(timer);
      clearTimeout(cap);
      unlock();
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        // the wrapper is click-through; only the panels block the page, so it frees up as they lift
        <motion.div
          key="splash"
          className="splash-screen pointer-events-none fixed inset-0 z-[100]"
          role="status"
          aria-label="Loading Harikrushna Exports"
        >
          {/* Two curtains — white, then deep green following it up. Each is a screen tall plus
              a 5rem curved trailing edge (below the fold until it lifts), so -100% carries the
              curve clean off the top too. */}
          <motion.div
            aria-hidden
            exit={{ y: "-100%" }}
            transition={{ ...CURTAIN, delay: 0.12 }}
            className={cn(PANEL, "bg-navy-900")}
          />

          <motion.div exit={{ y: "-100%" }} transition={CURTAIN} className={cn(PANEL, "bg-white")}>
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-[calc(100%-5rem)] bg-[radial-gradient(ellipse_60%_55%_at_50%_45%,hsl(75_40%_94%),transparent_70%)]"
            />

            <motion.div
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.35, ease: "easeIn" }}
              className="relative flex h-[calc(100%-5rem)] flex-col items-center justify-center gap-12 px-6 sm:gap-14"
            >
              {/* the logo lockup (560:192, as public/logo.png), built from its parts */}
              <div aria-hidden className="relative aspect-[560/192] w-[min(19rem,78vw)] sm:w-[25rem] lg:w-[28rem]">
                {/* lets the preload scanner fetch the sprite straight from the HTML (the layers
                    below only use it as a CSS background, which would be found later) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SPRITE} alt="" fetchPriority="high" className="hidden" />
                <div className="splash-mark">
                  <span className="splash-layer splash-arc-green" />
                  <span className="splash-layer splash-arc-orange" />
                  <span className="splash-layer splash-letters" />
                  <span className="splash-layer splash-sprout" />
                  <span className="splash-layer splash-leaves" />
                </div>
                <span className="splash-layer splash-name" />
                <span className="splash-layer splash-exports" />
              </div>

              <div className="flex flex-col items-center gap-5 text-center">
                <span aria-hidden className="splash-progress relative h-px w-36 overflow-hidden bg-border" />
                <span className="splash-tagline text-[0.8125rem] tracking-wide text-muted-foreground sm:text-sm">
                  Nurtured by Nature, Delivered to the World.
                </span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
