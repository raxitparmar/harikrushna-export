import Link from "next/link";
import { ArrowRight } from "lucide-react";

import products from "@/data/products.json";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/common/product-card";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { HomeHeading, SECTION_Y, TINT_BG } from "./primitives";

export function ProductsShowcase() {
  const all = products as Product[];
  const featured = all.filter((p) => p.featured).slice(0, 4);
  const list = featured.length ? featured : all.slice(0, 4);

  return (
    <section className={`relative overflow-hidden ${TINT_BG} ${SECTION_Y}`}>
      <div className="container-wide">
        <HomeHeading
          layout="stack"
          oneLine="both"
          eyebrow="Our Catalogue"
          title="Premium products, export-ready"
          description="A curated selection from our full range of grains, spices, pulses and fresh produce — each graded and packed to international specification."
          action={
            <Button asChild variant="outline" className="bg-white">
              <Link href="/products">
                View all products
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          }
        />

        <Stagger
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4"
          amount={0.08}
        >
          {list.map((product) => (
            <StaggerItem key={product.id} className="h-full">
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
