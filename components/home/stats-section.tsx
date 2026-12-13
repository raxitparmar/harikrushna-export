import company from "@/data/company.json";
import type { Stat } from "@/lib/types";
import { Counter } from "@/components/common/counter";
import { Icon } from "@/components/common/icon";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { Corrugation, DashedLine } from "./primitives";

export function StatsSection({ stats = company.stats as Stat[] }: { stats?: Stat[] }) {

  return (
    <section
      aria-label="Harikrushna Exports in numbers"
      className="relative isolate overflow-hidden bg-navy-950 text-white"
    >
      {/* corrugated-container skin + soft light */}
      <Corrugation tone="dark" className="inset-0 -z-10 opacity-80" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_90%_at_15%_0%,hsl(var(--ocean)/0.28),transparent_70%),radial-gradient(ellipse_50%_80%_at_90%_100%,hsl(var(--emerald)/0.14),transparent_70%)]"
      />

      <div className="container-wide py-16 md:py-20 lg:py-24">
        <Stagger className="grid grid-cols-2 gap-y-12 lg:grid-cols-4" amount={0.1}>
          {stats.map((stat, i) => (
            <StaggerItem key={stat.id}>
              <div className="relative pr-4 pt-8 sm:pr-8">
                {/* route segment + waypoint */}
                <DashedLine className="absolute inset-x-0 top-0 text-white/25" />
                <span
                  aria-hidden
                  className={
                    i === stats.length - 1
                      ? "absolute -top-[5px] left-0 size-[11px] rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"
                      : "absolute -top-[5px] left-0 size-[11px] rounded-full border-2 border-ocean-300 bg-navy-950"
                  }
                />

                <div className="flex items-center gap-2 text-ocean-200">
                  <Icon name={stat.icon} className="size-4" />
                  <span className="font-display text-xs font-bold tabular-nums tracking-wide text-white/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-4 whitespace-nowrap font-display text-[2.6rem]/none font-semibold tracking-[-0.04em] sm:text-6xl/none xl:text-7xl/none">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="mt-3 text-sm font-medium text-white/60 sm:text-base">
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
