"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

import type { GalleryImage } from "@/lib/types";
import { cn } from "@/lib/utils";

const aspect: Record<GalleryImage["span"], string> = {
  tall: "aspect-[3/4]",
  wide: "aspect-[3/2]",
  normal: "aspect-square",
};

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState<number | null>(null);
  const categories = useMemo(() => {
    const s: string[] = [];
    for (const g of images) if (!s.includes(g.category)) s.push(g.category);
    return ["All", ...s];
  }, [images]);
  const [filter, setFilter] = useState("All");

  const shown = useMemo(
    () => (filter === "All" ? images : images.filter((i) => i.category === filter)),
    [filter, images],
  );

  const close = useCallback(() => setActive(null), []);
  const next = useCallback(
    () => setActive((a) => (a === null ? a : (a + 1) % shown.length)),
    [shown.length],
  );
  const prev = useCallback(
    () => setActive((a) => (a === null ? a : (a - 1 + shown.length) % shown.length)),
    [shown.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [active, close, next, prev]);

  return (
    <div>
      {/* Filter chips appear only once there is more than one category */}
      {categories.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                filter === cat
                  ? "bg-navy-900 text-white"
                  : "border border-border bg-background text-foreground/70 hover:border-ocean/40 hover:text-foreground",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {shown.map((image, i) => (
          <button
            key={image.id}
            onClick={() => setActive(i)}
            className={cn(
              "group relative block w-full overflow-hidden rounded-2xl border border-border shadow-soft",
              aspect[image.span],
            )}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy-950/75 via-navy-950/10 to-transparent opacity-0 transition-opacity duration-400 group-hover:opacity-100">
              <div className="flex w-full items-center justify-between p-4 text-white">
                <span className="text-sm font-medium">{image.category}</span>
                <Maximize2 className="size-4" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {active !== null && shown[active] && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-sm animate-fade-in"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button
            className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            onClick={close}
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
          <button
            className="absolute left-3 grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Previous"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            className="absolute right-3 grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next"
          >
            <ChevronRight className="size-6" />
          </button>

          <figure
            className="relative flex w-full max-w-5xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-[80vh] w-full">
              <Image
                src={shown[active].src}
                alt={shown[active].alt}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />
            </div>
            <figcaption className="mt-4 text-center text-sm text-white/80">
              {shown[active].alt} · {active + 1} / {shown.length}
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
