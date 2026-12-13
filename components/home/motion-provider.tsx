"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Makes every framer-motion animation inside the home sections honour the
 * visitor's `prefers-reduced-motion` setting (transforms are skipped, content
 * simply fades in).
 */
export function HomeMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
