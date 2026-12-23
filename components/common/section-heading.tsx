import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

/**
 * Section heading in the landing-page style: eyebrow line + label, a large tight title
 * (balanced so it never leaves a one-word last line) and the description underneath.
 * Left-aligned by default, like the home sections.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
  eyebrowIcon,
  as: Heading = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: "center" | "left";
  className?: string;
  eyebrowIcon?: ReactNode;
  /** "h1" when the heading opens a page that has no banner. */
  as?: "h1" | "h2";
}) {
  const center = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        center ? "mx-auto max-w-3xl items-center text-center" : "max-w-3xl items-start",
        className,
      )}
    >
      {eyebrow && (
        <Reveal variant="up">
          <span className="eyebrow">
            {eyebrowIcon ?? <span className="inline-block h-px w-6 bg-ocean-500/70" />}
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal variant="up" delay={0.05}>
        <Heading className="text-balance font-display text-[2rem]/[1.12] font-semibold tracking-[-0.03em] text-navy-950 sm:text-[2.5rem]/[1.1] lg:text-[2.875rem]/[1.1]">
          {title}
        </Heading>
      </Reveal>
      {description && (
        <Reveal variant="up" delay={0.1}>
          <p
            className={cn(
              "max-w-2xl text-base/[1.7] text-muted-foreground sm:text-lg/[1.65]",
              center && "mx-auto",
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
      {action && (
        <Reveal variant="up" delay={0.15} className="mt-1">
          {action}
        </Reveal>
      )}
    </div>
  );
}
