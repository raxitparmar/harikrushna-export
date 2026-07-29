import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductCard } from "@/components/common/product-card";
import { Stagger, StaggerItem } from "@/components/common/stagger";

export function FeaturedProducts({ products }: { products: Product[] }) {
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const list = featured.length ? featured : products.slice(0, 4);

  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Our Catalogue"
            title="Premium products, export-ready"
            description="A curated selection from our full range of grains, spices, pulses and fresh produce — each graded and packed to international specification."
          />
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/products">
              View all products
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <Stagger
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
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
