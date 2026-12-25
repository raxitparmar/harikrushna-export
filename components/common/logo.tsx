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
 * `height` sets the drawn size; pass `imgClassName` instead to size it with classes
 * (e.g. responsive heights that animate), with `height` as the largest size used.
 */
export function Logo({
  className,
  variant = "auto",
  height = 40,
  imgClassName,
}: {
  className?: string;
  variant?: "auto" | "dark";
  height?: number;
  imgClassName?: string;
}) {
  const w = Math.round((height * 560) / 192);
  const size = imgClassName ? undefined : { height };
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
          className={cn("w-auto", imgClassName)}
          style={size}
          priority
        />
      ) : (
        <>
          <Image
            src="/logo.png"
            alt="Harikrushna Exports"
            width={w}
            height={height}
            className={cn("w-auto on-photo:hidden", imgClassName)}
            style={size}
            priority
          />
          <Image
            src="/logo-white.png"
            alt="Harikrushna Exports"
            width={w}
            height={height}
            className={cn("hidden w-auto on-photo:block", imgClassName)}
            style={size}
            priority
          />
        </>
      )}
    </Link>
  );
}
