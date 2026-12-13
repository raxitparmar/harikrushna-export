import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Emblem-only mark (the HE monogram in the green/orange ring). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo-mark.png"
      alt="Harikrushna Exports"
      width={200}
      height={196}
      className={cn("h-9 w-auto object-contain", className)}
      priority
    />
  );
}

/**
 * Full logo lockup.
 * variant "auto" swaps to the white logo while the navbar sits over a dark photo banner;
 * variant "dark" always renders the white logo (for dark surfaces like the footer).
 */
export function Logo({
  className,
  variant = "auto",
  height = 40,
}: {
  className?: string;
  variant?: "auto" | "dark";
  height?: number;
}) {
  const w = Math.round((height * 560) / 192);
  return (
    <Link
      href="/"
      className={cn("inline-flex shrink-0 items-center", className)}
      aria-label="Harikrushna Exports — home"
    >
      {variant === "dark" ? (
        <Image
          src="/logo-white.png"
          alt="Harikrushna Exports"
          width={w}
          height={height}
          className="w-auto"
          style={{ height }}
          priority
        />
      ) : (
        <>
          <Image
            src="/logo.png"
            alt="Harikrushna Exports"
            width={w}
            height={height}
            className="w-auto on-photo:hidden"
            style={{ height }}
            priority
          />
          <Image
            src="/logo-white.png"
            alt="Harikrushna Exports"
            width={w}
            height={height}
            className="hidden w-auto on-photo:block"
            style={{ height }}
            priority
          />
        </>
      )}
    </Link>
  );
}
