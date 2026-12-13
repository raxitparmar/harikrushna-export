import type { ReactNode } from "react";
import Image from "next/image";
import { MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import { Corrugation, DashedLine } from "@/components/home/primitives";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Reveal } from "./reveal";

/**
 * Inner-page banner: a full-width photo under a deep-green gradient with white type.
 * Like the 3D scene on the home page, it runs up behind the transparent navbar;
 * `data-hero="dark"` tells the navbar (via the `on-photo:` variant) to use light type
 * until it turns solid on scroll.
 * Without `image` it becomes the graphic version of the home page's closing CTA instead:
 * a ribbed container wall, green/saffron glows and a dashed shipping route along the bottom.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  image,
  imageAlt = "",
  imageClassName,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs: Crumb[];
  children?: ReactNode;
  /** Local path or allow-listed remote URL. Omit for the photo-free graphic banner. */
  image?: string;
  imageAlt?: string;
  /** e.g. an object-position tweak for the photo. */
  imageClassName?: string;
}) {
  return (
    <section data-hero="dark" className="relative isolate overflow-hidden bg-navy-950 text-white">
      {image ? (
        <>
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className={cn("-z-20 object-cover", imageClassName)}
          />
          {/* phones: text spans the full width, so darken evenly … */}
          <div aria-hidden className="absolute inset-0 -z-10 bg-navy-950/75 lg:hidden" />
          {/* … desktop: fade from solid green behind the text to the open photo on the right */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,hsl(153_70%_7%/0.93)_0%,hsl(153_70%_7%/0.8)_40%,hsl(153_70%_7%/0.22)_100%)] lg:block"
          />
          {/* soft shade under the navbar so its white links read over bright parts of the photo */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 -z-10 h-44 bg-gradient-to-b from-navy-950/70 via-navy-950/25 to-transparent"
          />
        </>
      ) : (
        <>
          {/* container wall: ribs fade in from the right, like the home page's closing CTA */}
          <Corrugation
            tone="dark"
            className="inset-0 -z-10 [mask-image:linear-gradient(100deg,transparent_30%,black_85%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_75%_at_0%_0%,hsl(var(--ocean)/0.35),transparent_70%),radial-gradient(ellipse_45%_70%_at_100%_100%,hsl(var(--emerald)/0.26),transparent_70%)]"
          />
        </>
      )}
      {/* soft landing: the banner melts into the page instead of ending on a hard edge
          (same idea as the fade at the end of the home page's 3D scene) */}
      <div aria-hidden className="hero-fade pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-32 md:h-40 lg:h-48" />

      {/* The bottom padding is a little deeper than the top so the copy always ends above the
          fade (where it is still ~95% transparent): fade 8 / 10 / 12rem, padding 6.5 / 8 / 10rem.
          From md up the banner is a little taller than the first screen (capped at 48rem), so the
          photo is still dissolving at the bottom edge and the solid white sits just below the fold,
          as on Products.
          The copy is anchored to the bottom, so its distance to the fade never changes; short
          pages simply get a little more photo above. */}
      <div className="container-wide flex flex-col pb-[6.5rem] pt-32 md:min-h-[min(100svh_+_3rem,48rem)] md:justify-end md:pb-32 md:pt-36 lg:pb-40 lg:pt-[10.5rem]">
        <Reveal variant="up">
          <Breadcrumbs items={crumbs} tone="dark" />
        </Reveal>

        <div className="mt-8 flex max-w-3xl flex-col gap-5">
          {eyebrow && (
            <Reveal variant="up" delay={0.05}>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ocean-200">
                <span aria-hidden className="inline-block h-px w-6 bg-ocean-300/70" />
                {eyebrow}
              </span>
            </Reveal>
          )}
          <Reveal variant="up" delay={0.1}>
            <h1 className="font-display text-[2.25rem]/[1.1] font-semibold tracking-[-0.03em] text-white sm:text-[3rem]/[1.08] lg:text-[3.5rem]/[1.08] [&_.text-gradient]:from-white [&_.text-gradient]:via-ocean-200 [&_.text-gradient]:to-emerald-300">
              {title}
            </h1>
          </Reveal>
          {description && (
            <Reveal variant="up" delay={0.15}>
              <p className="max-w-2xl text-base/[1.7] text-white/75 sm:text-lg/[1.65]">{description}</p>
            </Reveal>
          )}
          {children && (
            <Reveal variant="up" delay={0.2} className="mt-2">
              {children}
            </Reveal>
          )}
        </div>

        {!image && (
          // shipping route: origin → destination
          <Reveal variant="up" delay={0.25}>
            <div aria-hidden className="mt-14 flex items-center gap-3 md:mt-16">
              <span className="size-3 shrink-0 rounded-full border-2 border-ocean-300" />
              <DashedLine dash={8} gap={8} className="h-[2px] flex-1 text-white/25" />
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white ring-8 ring-emerald-500/15">
                <MapPin className="size-4" />
              </span>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

/** Glassy pill for highlights inside a PageHero (icons pick up the saffron accent). */
export function HeroChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur [&_svg]:size-4 [&_svg]:text-emerald-300",
        className,
      )}
    >
      {children}
    </span>
  );
}
