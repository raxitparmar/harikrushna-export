"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { LogoMark } from "@/components/common/logo";

export function LoadingScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Only splash once per browser session.
    if (typeof window !== "undefined" && sessionStorage.getItem("hk-splash")) {
      setVisible(false);
      return;
    }
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const t = setTimeout(
      () => {
        sessionStorage.setItem("hk-splash", "1");
        setVisible(false);
      },
      prefersReduced ? 0 : 1100,
    );
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] grid place-items-center bg-background"
        >
          <div className="flex flex-col items-center gap-6">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <LogoMark className="size-14 rounded-2xl" />
            </motion.div>
            <div className="flex flex-col items-center gap-3">
              <span className="font-display text-sm font-semibold tracking-tight text-foreground">
                Harikrushna Exports
              </span>
              <div className="h-0.5 w-32 overflow-hidden rounded-full bg-border">
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ duration: 1, ease: "easeInOut", repeat: Infinity }}
                  className="h-full w-1/2 rounded-full bg-gradient-to-r from-ocean to-emerald"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
