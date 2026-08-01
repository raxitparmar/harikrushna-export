"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { ProductCard } from "@/components/common/product-card";

export function ProductExplorer({ products }: { products: Product[] }) {
  const categories = useMemo(() => {
    const set: string[] = [];
    for (const p of products) if (!set.includes(p.category)) set.push(p.category);
    return ["All Products", ...set];
  }, [products]);

  // Map category slug -> display name, so a click on a category card (which
  // carries data-category-slug) can pre-select the matching filter.
  const slugToName = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of products) map[p.categorySlug] = p.category;
    return map;
  }, [products]);

  const [active, setActive] = useState("All Products");

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-category-slug]",
      );
      if (!el) return;
      const name = slugToName[el.dataset.categorySlug ?? ""];
      if (name) setActive(name);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [slugToName]);

  const filtered = useMemo(
    () =>
      active === "All Products"
        ? products
        : products.filter((p) => p.category === active),
    [active, products],
  );

  return (
    <div>
      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const isActive = active === cat;
          const count =
            cat === "All Products"
              ? products.length
              : products.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "text-white"
                  : "border border-border bg-background text-foreground/70 hover:border-ocean/40 hover:text-foreground",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="filter-pill"
                  transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                  className="absolute inset-0 -z-0 rounded-full bg-navy-900"
                />
              )}
              <span className="relative z-10">{cat}</span>
              <span
                className={cn(
                  "relative z-10 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
                  isActive ? "bg-white/15 text-white" : "bg-secondary text-muted-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <motion.div
        layout
        className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              className="h-full"
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
