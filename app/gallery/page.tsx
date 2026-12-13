import { Container, Images } from "lucide-react";

import type { GalleryImage } from "@/lib/types";
import { pageMetadata } from "@/lib/seo";
import gallery from "@/data/gallery.json";
import { HeroChip, PageHero } from "@/components/common/page-hero";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { GalleryGrid } from "@/components/sections/gallery-grid";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata = pageMetadata({
  title: "Gallery",
  description:
    "A behind-the-scenes look at Harikrushna Exports — real moments from our export operation, exhibitions and journey.",
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Gallery", url: "/gallery" },
        ]}
      />

      <PageHero
        eyebrow="Gallery"
        title="Moments from Harikrushna Exports"
        description="A behind-the-scenes look at our export business — from consignments loaded and dispatched to the exhibitions, visits and milestones along the way. We&rsquo;ll keep adding to this space as our journey grows."
        crumbs={[{ label: "Gallery" }]}
      >
        <div className="flex flex-wrap gap-2">
          <HeroChip>
            <Images aria-hidden />
            {gallery.length} photos
          </HeroChip>
          <HeroChip>
            <Container aria-hidden />
            Container loading &amp; dispatch
          </HeroChip>
        </div>
      </PageHero>

      {/* Masonry gallery */}
      <section className="pb-20 pt-12 md:pb-24 md:pt-14">
        <div className="container-wide">
          <GalleryGrid images={gallery as GalleryImage[]} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
