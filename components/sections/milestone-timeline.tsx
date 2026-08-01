"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

import type { Milestone } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO, viewportOnce } from "@/lib/motion";

export function MilestoneTimeline({ milestones }: { milestones: Milestone[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 65%", "end 60%"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <div ref={ref} className="relative mx-auto max-w-5xl">
      {/* Center spine (desktop) / left spine (mobile) — fills with scroll */}
      <div className="absolute bottom-0 left-6 top-0 w-px bg-border md:left-1/2 md:-translate-x-1/2">
        <motion.div
          style={{ scaleY }}
          className="absolute inset-0 origin-top bg-gradient-to-b from-ocean via-ocean to-emerald"
        />
      </div>

      <ul className="space-y-8 md:space-y-2">
        {milestones.map((milestone, i) => {
          const left = i % 2 === 0;
          return (
            <li
              key={milestone.year}
              className="relative flex items-start gap-6 md:min-h-[7.5rem] md:items-center md:gap-0"
            >
              {/* Node — the year */}
              <div className="absolute left-6 top-1 z-10 -translate-x-1/2 md:left-1/2 md:top-1/2 md:-translate-y-1/2">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  className="grid size-12 place-items-center rounded-full border-4 border-background bg-navy-900 font-display text-xs font-bold tracking-tight text-white shadow-card"
                >
                  {milestone.year}
                </motion.div>
              </div>

              {/* Card */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                className={cn(
                  "ml-16 w-full md:ml-0 md:w-[calc(50%-3rem)]",
                  left ? "md:mr-auto md:pr-10 md:text-right" : "md:ml-auto md:pl-10",
                )}
              >
                <div className="group rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:border-ocean/30 hover:shadow-card">
                  <span className="text-xs font-bold uppercase tracking-wide text-ocean">
                    {milestone.year}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold tracking-tight">
                    {milestone.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {milestone.description}
                  </p>
                </div>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
