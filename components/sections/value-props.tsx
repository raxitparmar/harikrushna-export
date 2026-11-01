import type { ValueProp } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/common/icon";
import { Stagger, StaggerItem } from "@/components/common/stagger";

export function ValueProps({
  values,
  columns = 4,
}: {
  values: ValueProp[];
  columns?: 3 | 4;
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
      {values.map((value) => (
        <StaggerItem key={value.id} className="h-full">
          <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card">
            <div className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-ocean/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="grid size-12 place-items-center rounded-xl bg-navy-900 text-white transition-transform duration-500 group-hover:scale-105">
              <Icon name={value.icon} className="size-6" />
            </span>
            {value.label && (
              <span className="mt-5 text-xs font-semibold uppercase tracking-wider text-ocean">
                {value.label}
              </span>
            )}
            <h3
              className={cn(
                "font-display text-lg font-semibold tracking-tight",
                value.label ? "mt-1.5" : "mt-5",
              )}
            >
              {value.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {value.description}
            </p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
