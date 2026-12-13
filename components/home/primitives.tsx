import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/common/reveal";

/**
 * Shared visual language for the home page sections ("From Halvad to the World"):
 * numbered route kickers, dashed shipping-route lines and corrugated-container
 * textures. Server-safe (no hooks) — only Reveal is a client island.
 */

type Tone = "light" | "dark";

/** Very light warm-green tint used for the alternating light bands. */
export const TINT_BG = "bg-[hsl(75_32%_96.5%)]";

/** Vertical rhythm shared by the full-width home sections. */
export const SECTION_Y = "py-20 md:py-24 lg:py-28";

/* -------------------------------------------------------------------------- */
/*  Dashed shipping-route line                                                 */
/* -------------------------------------------------------------------------- */

export function DashedLine({
  vertical = false,
  dash = 6,
  gap = 6,
  className,
}: {
  vertical?: boolean;
  dash?: number;
  gap?: number;
  className?: string;
}) {
  const style: CSSProperties = vertical
    ? {
        backgroundImage: `linear-gradient(180deg, currentColor ${dash}px, transparent ${dash}px)`,
        backgroundSize: `100% ${dash + gap}px`,
        backgroundRepeat: "repeat-y",
      }
    : {
        backgroundImage: `linear-gradient(90deg, currentColor ${dash}px, transparent ${dash}px)`,
        backgroundSize: `${dash + gap}px 100%`,
        backgroundRepeat: "repeat-x",
      };
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none block", vertical ? "w-px" : "h-px", className)}
      style={style}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Corrugated container texture                                               */
/* -------------------------------------------------------------------------- */

const CORRUGATION: Record<Tone, string> = {
  dark: "repeating-linear-gradient(90deg, hsl(0 0% 100% / 0.055) 0 2px, transparent 2px 9px, hsl(153 70% 3% / 0.35) 9px 11px, transparent 11px 20px)",
  light:
    "repeating-linear-gradient(90deg, hsl(151 66% 11% / 0.05) 0 2px, transparent 2px 9px, hsl(0 0% 100% / 0.9) 9px 11px, transparent 11px 20px)",
};

/** Absolutely-positioned ribbed texture, like the side of a shipping container. */
export function Corrugation({
  tone = "dark",
  className,
  style,
}: {
  tone?: Tone;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute", className)}
      style={{ backgroundImage: CORRUGATION[tone], ...style }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Section label — same look as the original site's eyebrow ("— Global Network") */
/* -------------------------------------------------------------------------- */

export function SectionKicker({
  label,
  tone = "light",
  className,
}: {
  label: string;
  tone?: Tone;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]",
        dark ? "text-ocean-200" : "text-ocean-600",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("inline-block h-px w-6", dark ? "bg-ocean-300/70" : "bg-ocean-500/70")}
      />
      {label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section heading                                                            */
/* -------------------------------------------------------------------------- */

const TITLE_SIZE = {
  lg: "text-[2.125rem]/[1.12] sm:text-[2.75rem]/[1.1] lg:text-[3.375rem]/[1.1]",
  md: "text-[2rem]/[1.12] sm:text-[2.5rem]/[1.1] lg:text-[2.875rem]/[1.1]",
} as const;

export function HomeHeading({
  eyebrow,
  title,
  description,
  action,
  tone = "light",
  layout = "stack",
  size = "lg",
  oneLine,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  tone?: Tone;
  /** "split" = title left, description + action right (lg+). */
  layout?: "stack" | "split";
  size?: keyof typeof TITLE_SIZE;
  /** Stack layout: keep the title (and optionally the description) on a single line from xl up. */
  oneLine?: "title" | "both";
  className?: string;
}) {
  const dark = tone === "dark";
  const titleEl = (
    <h2
      className={cn(
        "font-display font-semibold tracking-[-0.03em]",
        TITLE_SIZE[size],
        oneLine && "xl:whitespace-nowrap",
        dark ? "text-white" : "text-navy-950",
      )}
    >
      {title}
    </h2>
  );
  const descEl = description ? (
    <p
      className={cn(
        oneLine === "both"
          ? "text-base/[1.7] sm:text-lg/[1.65] xl:whitespace-nowrap xl:text-base/[1.7]"
          : oneLine === "title"
            ? "text-balance text-base/[1.7] sm:text-lg/[1.65] xl:text-base/[1.7]"
            : "text-base/[1.7] sm:text-lg/[1.65]",
        dark ? "text-white/65" : "text-muted-foreground",
      )}
    >
      {description}
    </p>
  ) : null;

  return (
    <div className={className}>
      <Reveal variant="up">
        <SectionKicker label={eyebrow} tone={tone} />
      </Reveal>

      {layout === "split" ? (
        <div
          className={cn(
            "mt-7 grid gap-6 md:mt-9 lg:grid-cols-12 lg:gap-12",
            // with a button the right column is taller — align tops instead
            action ? "lg:items-start" : "lg:items-end",
          )}
        >
          <Reveal variant="up" delay={0.05} className="lg:col-span-7">
            {titleEl}
          </Reveal>
          {(descEl || action) && (
            <Reveal variant="up" delay={0.1} className="lg:col-span-5">
              <div className="flex flex-col items-start gap-6">
                {descEl}
                {action}
              </div>
            </Reveal>
          )}
        </div>
      ) : (
        <div className="mt-7 flex flex-col items-start gap-5 md:mt-8">
          <Reveal variant="up" delay={0.05}>
            {titleEl}
          </Reveal>
          {descEl && (
            <Reveal variant="up" delay={0.1}>
              {descEl}
            </Reveal>
          )}
          {action && (
            <Reveal variant="up" delay={0.15} className="mt-2">
              {action}
            </Reveal>
          )}
        </div>
      )}
    </div>
  );
}
