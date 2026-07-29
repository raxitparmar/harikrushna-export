"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Eye,
  MapPin,
  Package,
  ShieldCheck,
} from "lucide-react";

import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Dialog>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card">
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.07]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/5 to-transparent opacity-80" />

          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {product.badge && (
              <Badge variant="emerald" className="backdrop-blur">
                {product.badge}
              </Badge>
            )}
          </div>

          {/* Quick view on hover */}
          <div className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center justify-between opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-navy-800 backdrop-blur">
              {product.category}
            </span>
            <DialogTrigger asChild>
              <button className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-soft backdrop-blur transition-colors hover:bg-white">
                <Eye className="size-3.5" />
                Quick View
              </button>
            </DialogTrigger>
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
          <DialogTrigger asChild>
            <button className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ocean transition-colors hover:text-ocean-700">
              View details
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </DialogTrigger>
        </div>
      </article>

      <ProductQuickView product={product} />
    </Dialog>
  );
}

function ProductQuickView({ product }: { product: Product }) {
  return (
    <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto p-0">
      <div className="grid md:grid-cols-2">
        <div className="relative min-h-[240px] md:min-h-full">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 384px"
            className="object-cover md:rounded-l-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent md:rounded-l-2xl" />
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
