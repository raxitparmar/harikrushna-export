import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { DashedLine } from "@/components/home/primitives";

/**
 * The landing page's card: white tile, deep-green icon square (saffron on hover),
 * a corner marker (step number, term code …), title, dashed rule and copy.
 */
export function FeatureCard({
  icon,
  title,
  description,
  corner,
  className,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Top-right marker, e.g. <CardIndex n={1} /> or a short tag. */
  corner?: ReactNode;
  className?: string;
  /** Extra content under the description. */
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-card sm:p-7",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-navy-950 text-white transition-colors duration-500 group-hover:bg-emerald-500 [&_svg]:size-6">
          {icon}
        </span>
        {corner}
      </div>
      <h3 className="mt-7 font-display text-xl/[1.3] font-semibold tracking-tight text-navy-950">{title}</h3>
      <DashedLine className="mt-4 w-12 text-navy-900/30" />
      {description && <p className="mt-4 text-sm/[1.7] text-muted-foreground">{description}</p>}
      {children}
    </div>
  );
}

/** Two-digit step number for a FeatureCard corner. */
export function CardIndex({ n }: { n: number }) {
  return (
    <span className="font-display text-sm font-bold tabular-nums text-navy-900/25">
      {String(n).padStart(2, "0")}
    </span>
  );
}

/** Small pill tag for a FeatureCard corner (e.g. an Incoterm code). */
export function CardTag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-[hsl(75_32%_95%)] px-2.5 py-1 font-mono text-[0.7rem] font-semibold tracking-wider text-navy-900/70">
      {children}
    </span>
  );
}
