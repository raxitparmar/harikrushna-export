import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  eyebrowIcon,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
  eyebrowIcon?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-3xl text-center items-center" : "max-w-2xl items-start",
        className,
      )}
    >
      {eyebrow && (
        <Reveal variant="up">
          <span className="eyebrow">
            {eyebrowIcon ?? (
              <span className="inline-block h-px w-6 bg-ocean-500/70" />
            )}
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal variant="up" delay={0.05}>
        <h2 className="font-display text-3xl/[1.15] font-semibold tracking-tight text-foreground sm:text-4xl/[1.15] lg:text-[2.75rem]/[1.15]">
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal variant="up" delay={0.1}>
          <p
            className={cn(
              "text-base leading-relaxed text-muted-foreground sm:text-lg",
              align === "center" ? "mx-auto max-w-2xl" : "max-w-xl",
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  );
}
