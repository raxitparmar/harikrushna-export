"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { LogoMark } from "@/components/common/logo";

const WORD = "HARIKRUSHNA";
/** Length of the CSS intro (ring draw, wordmark, tagline), counted from first paint. */
const INTRO_MS = 2100;
/** Don't wait on slow assets past this (ms since navigation) — the intro still finishes first. */
const MAX_MS = 4500;

/**
 * Entry splash, shown once per tab session: the logo mark inside a ring that draws
 * itself, the wordmark letter by letter, then the whole panel lifts away like a
 * curtain. The intro is CSS (see `.splash-*` in globals.css) so it plays from the very
 * first paint, before React hydrates; JS only decides when to lift it.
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
        <motion.div
          key="splash"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          className="splash-screen fixed inset-0 z-[100] bg-white"
          role="status"
          aria-label="Loading Harikrushna Exports"
        >
          {/* curved trailing edge — sits below the viewport until the panel lifts */}
          <div aria-hidden className="absolute inset-x-0 top-full h-20 rounded-b-[50%] bg-white" />
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_45%,hsl(75_40%_94%),transparent_70%)]"
          />

          <motion.div
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.35, ease: "easeIn" }}
            className="relative flex h-full flex-col items-center justify-center gap-8 px-6"
          >
            {/* ring + mark */}
            <div className="relative grid size-36 place-items-center sm:size-44">
              <span className="splash-halo absolute inset-3 rounded-full bg-ocean/15" />
              <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90" aria-hidden>
                <defs>
                  <linearGradient id="splash-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--ocean))" />
                    <stop offset="100%" stopColor="hsl(var(--emerald))" />
                  </linearGradient>
                </defs>
                <circle cx="60" cy="60" r="56" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="none"
                  stroke="url(#splash-grad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  pathLength={100}
                  className="splash-draw"
                />
              </svg>
              {/* dot riding the leading edge of the ring */}
              <span className="splash-orbit absolute inset-0" aria-hidden>
                <span className="splash-dot absolute left-1/2 top-[2px] size-2.5 -translate-x-1/2 rounded-full bg-emerald shadow-[0_0_0_4px_hsl(var(--emerald)/0.18)]" />
              </span>
              <div className="splash-pop relative grid size-24 place-items-center rounded-full bg-white shadow-[0_10px_30px_-12px_hsl(153_70%_7%/0.35)] sm:size-28">
                <LogoMark className="h-16 w-auto sm:h-20" />
              </div>
            </div>

            {/* wordmark */}
            <div className="flex flex-col items-center gap-2.5 text-center">
              <span className="flex font-display text-xl font-bold tracking-[0.28em] text-navy-950 sm:text-2xl">
                {WORD.split("").map((ch, i) => (
                  <span key={i} className="splash-letter" style={{ animationDelay: `${0.45 + i * 0.045}s` }}>
                    {ch}
                  </span>
                ))}
              </span>
              <span className="splash-fade flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.5em] text-emerald-600" style={{ animationDelay: "1s" }}>
                <span className="h-px w-6 bg-emerald-500/50" />
                Exports
                <span className="h-px w-6 bg-emerald-500/50" />
              </span>
              <span className="splash-fade mt-3 text-sm text-muted-foreground" style={{ animationDelay: "1.25s" }}>
                Nurtured by Nature, Delivered to the World.
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
