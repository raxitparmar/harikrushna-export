"use client";

import { ArrowUp } from "lucide-react";

/** Footer "Back to top" — smooth scroll, or an instant jump when the visitor prefers reduced motion. */
export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      }
      className="group inline-flex items-center gap-2.5 text-sm font-semibold text-white/75 transition-colors hover:text-white"
    >
      Back to top
      <span className="grid size-[34px] place-items-center rounded-full border border-white/20 transition-colors group-hover:border-emerald-500 group-hover:bg-emerald-500 group-hover:text-white">
        <ArrowUp className="size-4" aria-hidden />
      </span>
    </button>
  );
}
