import type { Stat } from "@/lib/types";
import { StatsSection } from "@/components/home/stats-section";

/**
 * Company figures on the inner pages — the landing page's stats band, so the numbers
 * look the same everywhere. `tone` is kept for call-site compatibility (always dark).
 */
export function StatsBand({ stats }: { stats: Stat[]; tone?: "dark" | "light"; className?: string }) {
  return <StatsSection stats={stats} />;
}
