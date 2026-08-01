"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  MapPin,
  Package,
  ShieldCheck,
} from "lucide-react";

import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

export function ProductCard({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <article
        role="button"
        tabIndex={0}
        aria-label={`View details for ${product.name}`}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.07]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/5 to-transparent opacity-80" />

          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-navy-800 backdrop-blur">
              {product.category}
            </span>
            {product.badge && (
              <Badge variant="emerald" className="backdrop-blur">
                {product.badge}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
            {product.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {product.shortDescription}
          </p>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 text-ocean" />
            {product.origin}
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ocean transition-colors group-hover:text-ocean-700">
            View details
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </article>

      <ProductQuickView product={product} />
    </Dialog>
  );
}

function ProductQuickView({ product }: { product: Product }) {
  return (
    <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
      <div className="grid md:grid-cols-2">
        {/* Full product image on a soft backdrop — shown uncropped */}
        <div className="relative flex min-h-[320px] items-center justify-center bg-gradient-to-br from-secondary/70 via-secondary/30 to-background p-5 md:min-h-full md:rounded-l-2xl">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 512px"
            className="object-contain p-3"
          />
          {product.badge && (
            <Badge variant="emerald" className="absolute left-4 top-4 backdrop-blur">
              {product.badge}
            </Badge>
          )}
        </div>

        <div className="flex flex-col p-6">
          <Badge variant="ocean" className="w-fit">
            {product.category}
          </Badge>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">
            {product.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>

          <Separator className="my-5" />

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {product.specifications.slice(0, 6).map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs text-muted-foreground">{spec.label}</dt>
                <dd className="text-sm font-semibold text-foreground">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <Package className="mt-0.5 size-4 shrink-0 text-ocean" />
              <div>
                <span className="font-medium text-foreground">Packaging: </span>
                <span className="text-muted-foreground">
                  {product.packaging.join(", ")}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald" />
              <div>
                <span className="font-medium text-foreground">MOQ: </span>
                <span className="text-muted-foreground">{product.moq}</span>
              </div>
            </div>
            {product.availability && (
              <div className="flex items-start gap-2">
                <CalendarClock className="mt-0.5 size-4 shrink-0 text-ocean" />
                <div>
                  <span className="font-medium text-foreground">
                    Availability:{" "}
                  </span>
                  <span className="text-muted-foreground">
                    {product.availability}
                  </span>
                </div>
              </div>
            )}
          </div>

          {product.applications?.length > 0 && (
            <div className="mt-5">
              <div className="text-xs font-medium text-muted-foreground">
                Applications
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {product.applications.slice(0, 5).map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-secondary px-2.5 py-1 text-xs text-foreground/80"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <Button asChild variant="ocean" className="flex-1">
              <Link href={`/contact?type=quote&product=${product.slug}`}>
                Request a Quote
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/products">All Products</Link>
            </Button>
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
