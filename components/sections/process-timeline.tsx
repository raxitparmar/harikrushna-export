"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

import type { ProcessStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO, viewportOnce } from "@/lib/motion";
import { Icon } from "@/components/common/icon";

export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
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
      {/* Center spine (desktop) / left spine (mobile) */}
      <div className="absolute bottom-0 left-6 top-0 w-px bg-border md:left-1/2 md:-translate-x-1/2">
        <motion.div
          style={{ scaleY }}
          className="absolute inset-0 origin-top bg-gradient-to-b from-ocean via-ocean to-emerald"
        />
      </div>

      <ul className="space-y-8 md:space-y-2">
        {steps.map((step, i) => {
          const left = i % 2 === 0;
          return (
            <li
              key={step.step}
              className="relative flex items-start gap-6 md:min-h-[7.5rem] md:items-center md:gap-0"
            >
              {/* Node */}
              <div className="absolute left-6 top-1 z-10 -translate-x-1/2 md:left-1/2 md:top-1/2 md:-translate-y-1/2">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  className="grid size-12 place-items-center rounded-full border-4 border-background bg-navy-900 text-white shadow-card"
                >
                  <Icon name={step.icon} className="size-5" />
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
                  <div
                    className={cn(
                      "flex items-center gap-3",
                      left && "md:flex-row-reverse",
                    )}
                  >
                    <span className="rounded-full bg-ocean/10 px-2.5 py-0.5 text-xs font-bold text-ocean">
                      Step {step.step}
                    </span>
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {step.duration}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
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
