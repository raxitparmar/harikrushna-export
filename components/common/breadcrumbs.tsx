import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: Crumb[];
  /** "dark" = light text for photo banners. */
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  const linkHover = dark ? "hover:text-white" : "hover:text-ocean";
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <ol className={cn("flex flex-wrap items-center gap-1.5", dark ? "text-white/70" : "text-muted-foreground")}>
        <li>
          <Link
            href="/"
            className={cn("inline-flex items-center gap-1 transition-colors", linkHover)}
          >
            <Home className="size-3.5" />
            <span className="sr-only sm:not-sr-only">Home</span>
          </Link>
        </li>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              <ChevronRight className="size-3.5 opacity-50" />
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={cn("transition-colors", linkHover)}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className={cn("font-medium", dark ? "text-white" : "text-foreground")}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
