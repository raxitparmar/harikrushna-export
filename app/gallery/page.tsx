import type { GalleryImage } from "@/lib/types";
import { pageMetadata } from "@/lib/seo";
import gallery from "@/data/gallery.json";
import { SectionHeading } from "@/components/common/section-heading";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { PageHero } from "@/components/common/page-hero";
import { GalleryGrid } from "@/components/sections/gallery-grid";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata = pageMetadata({
  title: "Gallery",
  description:
    "A visual walk through Harikrushna Exports — premium products, quality-controlled facilities, farm-level sourcing and the logistics that carry every shipment to port.",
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
        title="Inside our operation"
        description="From graded grains and freshly milled spices to the fields we source from and the containers that carry them across oceans — a closer look at how premium produce moves from farm to port."
        crumbs={[{ label: "Gallery" }]}
      />

      <section className="section-padding">
        <div className="container-wide">
          <SectionHeading
            align="left"
            eyebrow="Behind the Export"
            title="Products, facilities, sourcing and logistics"
            description="Every image is captured across our own workflow — the produce we grade, the facilities we run, the farms we partner with and the freight that delivers on time, in full."
            className="mb-12"
          />
          <GalleryGrid images={gallery as GalleryImage[]} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
