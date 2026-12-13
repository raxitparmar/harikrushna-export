"use client";

import { createContext, useContext } from "react";

import type { JourneyState } from "./timeline";

export type JourneyRefs = {
  state: JourneyState;
  /** True when the visitor prefers reduced motion: idle animations stay still. */
  calm: boolean;
};

export const JourneyContext = createContext<JourneyRefs | null>(null);

export function useJourney() {
  const ctx = useContext(JourneyContext);
  if (!ctx) throw new Error("useJourney must be used inside the journey scene");
  return ctx;
}
