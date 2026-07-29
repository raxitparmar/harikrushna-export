import countries from "@/data/countries.json";
import { landPath, MAP_HEIGHT, MAP_WIDTH } from "@/lib/world-geo";
import type { Country } from "@/lib/types";
import { cn } from "@/lib/utils";

const data = countries as Country[];
const ORIGIN = data.find((c) => c.code === "IN")!;

// Route destinations (by ISO code) — curated for visual spread.
const ROUTE_CODES = ["AE", "GB", "NL", "US", "SG", "AU", "BR", "ZA", "JP", "DE"];

const toX = (x: number) => (x / 100) * MAP_WIDTH;
const toY = (y: number) => (y / 100) * MAP_HEIGHT;

function arcPath(a: Country, b: Country) {
  const sx = toX(a.x);
  const sy = toY(a.y);
  const dx = toX(b.x);
  const dy = toY(b.y);
  const mx = (sx + dx) / 2;
  const my = (sy + dy) / 2;
  const dist = Math.abs(dx - sx);
  const cy = Math.max(12, my - dist * 0.32 - 24);
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${cy.toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)}`;
}

export function WorldMap({
  className,
  interactive = true,
}: {
  className?: string;
  interactive?: boolean;
}) {
  const routes = ROUTE_CODES.map((code) => data.find((c) => c.code === code)).filter(
    Boolean,
  ) as Country[];

  return (
    <div className={cn("relative w-full", className)}>
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="World map showing Harikrushna Exports shipping routes to 40+ countries"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(var(--ocean))" stopOpacity="0.1" />
            <stop offset="50%" stopColor="hsl(var(--ocean))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--emerald))" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="markerGlow">
            <stop offset="0%" stopColor="hsl(var(--ocean))" stopOpacity="0.35" />
            <stop offset="100%" stopColor="hsl(var(--ocean))" stopOpacity="0" />
          </radialGradient>
          <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="currentColor" opacity="0.5" />
          </pattern>
        </defs>

        {/* Land silhouette filled with a subtle dot texture */}
        <g className="text-navy-300/50 dark:text-navy-400/25">
          <path d={landPath} fill="url(#dots)" />
          <path
            d={landPath}
            fill="none"
            stroke="currentColor"
            strokeWidth={0.6}
            className="text-navy-300/40 dark:text-navy-500/30"
          />
        </g>

        {/* Shipping routes */}
        {routes.map((dest, i) => {
          const d = arcPath(ORIGIN, dest);
          return (
            <g key={dest.code}>
              <path id={`route-${i}`} d={d} fill="none" stroke="none" />
              {/* soft base line */}
              <path
                d={d}
                fill="none"
                stroke="hsl(var(--ocean))"
                strokeWidth={0.8}
                strokeOpacity={0.18}
                strokeLinecap="round"
              />
              {/* animated flowing dashes */}
              <path
                d={d}
                fill="none"
                stroke="url(#routeGrad)"
                strokeWidth={1.4}
                strokeLinecap="round"
                strokeDasharray="4 10"
                className="animate-dash-flow motion-reduce:animate-none"
                style={{ animationDelay: `${i * -1.4}s` }}
              />
              {/* moving cargo dot (SMIL, no JS) */}
              <circle r={3} fill="hsl(var(--emerald))">
                <animateMotion
                  dur={`${5 + (i % 4)}s`}
                  begin={`${i * 0.6}s`}
                  repeatCount="indefinite"
                  rotate="auto"
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="linear"
                >
                  <mpath href={`#route-${i}`} />
                </animateMotion>
                <animate
                  attributeName="opacity"
                  values="0;1;1;0"
                  keyTimes="0;0.1;0.85;1"
                  dur={`${5 + (i % 4)}s`}
                  begin={`${i * 0.6}s`}
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          );
        })}

        {/* Country markers */}
        {data.map((c) => {
          const cx = toX(c.x);
          const cy = toY(c.y);
          const isOrigin = c.code === "IN";
          return (
            <g key={c.code} className={cn(interactive && "group cursor-default")}>
              {(c.hub || isOrigin) && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={isOrigin ? 5 : 4}
                  fill="hsl(var(--ocean))"
                  className="origin-center animate-pulse-ring motion-reduce:animate-none"
                  style={{ transformBox: "fill-box", animationDelay: `${(cx % 5) * 0.4}s` }}
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isOrigin ? 4 : c.hub ? 3 : 1.8}
                fill={
                  isOrigin
                    ? "hsl(var(--emerald))"
                    : c.hub
                      ? "hsl(var(--ocean))"
                      : "hsl(var(--navy))"
                }
                stroke="white"
                strokeWidth={isOrigin ? 1.2 : 0.6}
                className="transition-all duration-300 group-hover:r-4"
              />
              {interactive && (
                <g className="pointer-events-none opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <rect
                    x={cx - c.name.length * 2.6 - 6}
                    y={cy - 20}
                    width={c.name.length * 5.2 + 12}
                    height={13}
                    rx={3}
                    fill="hsl(var(--navy))"
                  />
                  <text
                    x={cx}
                    y={cy - 11}
                    textAnchor="middle"
                    fontSize={8}
                    fill="white"
                    fontWeight={600}
                  >
                    {c.name}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
