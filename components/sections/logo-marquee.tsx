import Image from "next/image";

import type { Authority } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LogoMarquee({
  logos,
  label = "Registered & recognised by India's leading export & trade authorities",
  className,
}: {
  logos: Authority[];
  label?: string;
  className?: string;
}) {
  const row = [...logos, ...logos];
  return (
    <section
      className={cn("border-y border-border/70 bg-background py-12", className)}
    >
      <div className="container-wide">
        {label && (
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {label}
          </p>
        )}
        <div className="group relative mt-8 overflow-hidden mask-fade-x">
          <div className="flex w-max animate-marquee items-center gap-12 group-hover:[animation-play-state:paused] sm:gap-16">
            {row.map((logo, i) => (
              <div
                key={`${logo.slug}-${i}`}
                title={logo.name}
                className="flex h-32 shrink-0 items-center justify-center"
              >
                <Image
                  src={logo.image}
                  alt={logo.name}
                  width={logo.width}
                  height={logo.height}
                  className="h-28 w-auto object-contain opacity-95 transition duration-300 hover:opacity-100"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
