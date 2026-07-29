"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

import {
  blurUp,
  fadeIn,
  fadeLeft,
  fadeRight,
  fadeUp,
  scaleIn,
  viewportOnce,
} from "@/lib/motion";

const variantMap: Record<string, Variants> = {
  up: fadeUp,
  in: fadeIn,
  left: fadeLeft,
  right: fadeRight,
  scale: scaleIn,
  blur: blurUp,
};

type RevealProps = {
  children: ReactNode;
  variant?: keyof typeof variantMap;
  delay?: number;
  className?: string;
  as?: "div" | "span" | "li" | "section" | "article";
};

export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className,
  as = "div",
}: RevealProps) {
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      className={className}
      variants={variantMap[variant]}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      transition={{ delay }}
    >
      {children}
    </MotionTag>
  );
}
