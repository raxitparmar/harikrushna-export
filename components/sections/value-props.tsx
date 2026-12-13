import type { ValueProp } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/common/icon";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { DashedLine } from "@/components/home/primitives";

export function ValueProps({
  values,
  columns = 4,
  onTint = false,
}: {
  values: ValueProp[];
  columns?: 3 | 4;
  /** The section background is already tinted — keep every tile white. */
  onTint?: boolean;
}) {
  return (
    <Stagger
      className={cn(
        "grid gap-5",
        columns === 4
          ? "sm:grid-cols-2 lg:grid-cols-4"
          : "sm:grid-cols-2 lg:grid-cols-3",
      )}
      amount={0.08}
    >
      {values.map((value, i) => (
        <StaggerItem key={value.id} className="h-full">
          {/* same tile as the landing page's "Why Harikrushna" values */}
          <div
            className={cn(
              "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-card sm:p-7",
              !onTint && (i % 4 === 1 || i % 4 === 2) ? "border-transparent bg-[hsl(75_32%_95.5%)]" : "border-border bg-white",
            )}
          >
            <div className="flex items-start justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-navy-950 text-white transition-colors duration-500 group-hover:bg-emerald-500">
                <Icon name={value.icon} className="size-6" />
              </span>
              <span className="font-display text-sm font-bold tabular-nums text-navy-900/25">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            {value.label && (
              <span className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
                {value.label}
              </span>
            )}
            <h3
              className={cn(
                "font-display text-xl/[1.3] font-semibold tracking-tight text-navy-950",
                value.label ? "mt-2" : "mt-7",
              )}
            >
              {value.title}
            </h3>
            <DashedLine className="mt-4 w-12 text-navy-900/30" />
            <p className="mt-4 text-sm/[1.7] text-muted-foreground">{value.description}</p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
