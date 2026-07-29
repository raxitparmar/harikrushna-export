import type { Stat } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Counter } from "@/components/common/counter";
import { Icon } from "@/components/common/icon";
import { Reveal } from "@/components/common/reveal";
import { Stagger, StaggerItem } from "@/components/common/stagger";

export function StatsBand({
  stats,
  tone = "dark",
  className,
}: {
  stats: Stat[];
  tone?: "dark" | "light";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <section
      className={cn(
        "relative overflow-hidden",
        dark ? "bg-navy-900 text-white" : "bg-secondary/40",
        className,
      )}
    >
      {dark && (
        <div className="pointer-events-none absolute inset-0 -z-0 opacity-[0.15]">
          <div className="absolute inset-0 bg-grid-fade [background-size:44px_44px]" />
          <div className="absolute left-1/4 top-0 h-64 w-64 rounded-full bg-ocean/40 blur-3xl" />
          <div className="absolute right-1/4 bottom-0 h-64 w-64 rounded-full bg-emerald/30 blur-3xl" />
        </div>
      )}
      <div className="container-wide relative section-padding">
        <Stagger className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <StaggerItem key={stat.id}>
              <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                <div
                  className={cn(
                    "grid size-12 place-items-center rounded-xl",
                    dark ? "bg-white/10 text-ocean-200" : "bg-ocean/10 text-ocean",
                  )}
                >
                  <Icon name={stat.icon} className="size-6" />
                </div>
                <div className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </div>
                <div
                  className={cn(
                    "mt-2 text-sm font-medium",
                    dark ? "text-white/60" : "text-muted-foreground",
                  )}
                >
                  {stat.label}
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
