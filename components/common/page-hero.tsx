import type { ReactNode } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Reveal } from "./reveal";

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  align = "left",
  bgImage,
  bgAlt = "",
  bgImageClassName,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs: Crumb[];
  children?: ReactNode;
  align?: "left" | "center";
  bgImage?: string;
  bgAlt?: string;
  bgImageClassName?: string;
}) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-border/70",
        !bgImage && "bg-secondary/30",
      )}
    >
      {bgImage ? (
        /* Light map artwork on white — show it whole, aligned right, so it stays
           crisp (minimal upscaling) and blends into the page. */
        <div className="absolute inset-0 z-0">
          <Image
            src={bgImage}
            alt={bgAlt}
            fill
            priority
            sizes="100vw"
            className={cn("object-contain object-right", bgImageClassName)}
          />
          {/* soft left fade keeps the heading clean over white */}
          <div className="absolute inset-0 bg-gradient-to-r from-background from-15% via-background/70 to-transparent" />
        </div>
      ) : (
        /* Default decorative backdrop */
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid-fade [background-size:40px_40px] opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />
          <div className="absolute -top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-radial-fade blur-2xl" />
          <div className="absolute right-[8%] top-16 h-24 w-24 rounded-2xl border border-ocean/10 bg-ocean/5 [animation:float_7s_ease-in-out_infinite]" />
          <div className="absolute left-[6%] bottom-10 h-16 w-16 rounded-full border border-emerald/10 bg-emerald/5 [animation:float_9s_ease-in-out_infinite]" />
        </div>
      )}

      <div className="container-wide relative z-10 pb-16 pt-28 md:pb-20 md:pt-36 lg:pt-40">
        <Reveal variant="up">
          <Breadcrumbs items={crumbs} />
        </Reveal>

        <div
          className={cn(
            "mt-8 flex flex-col gap-5",
            align === "center" ? "mx-auto max-w-3xl items-center text-center" : "max-w-3xl",
          )}
        >
          {eyebrow && (
            <Reveal variant="up" delay={0.05}>
              <span className="eyebrow">
                <span className="inline-block h-px w-6 bg-ocean-500/70" />
                {eyebrow}
              </span>
            </Reveal>
          )}
          <Reveal variant="up" delay={0.1}>
            <h1 className="font-display text-4xl/[1.1] font-semibold tracking-tight text-foreground sm:text-5xl/[1.1] lg:text-6xl/[1.1]">
              {title}
            </h1>
          </Reveal>
          {description && (
            <Reveal variant="up" delay={0.15}>
              <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {description}
              </p>
            </Reveal>
          )}
          {children && (
            <Reveal variant="up" delay={0.2}>
              {children}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
