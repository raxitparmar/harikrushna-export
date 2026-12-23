import type { GalleryImage } from "@/lib/types";
import { pageMetadata } from "@/lib/seo";
import gallery from "@/data/gallery.json";
import { SectionHeading } from "@/components/common/section-heading";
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

      {/* No banner here: a plain heading under the navbar, then straight into the photos.
          Without a `data-hero` element the navbar keeps its dark type on the white page. */}
      <section className="pb-20 pt-28 md:pb-24 md:pt-32 lg:pt-36">
        <div className="container-wide">
          <SectionHeading
            as="h1"
            eyebrow="Gallery"
            title="Moments from Harikrushna Exports"
            description="A behind-the-scenes look at our export business — from consignments loaded and dispatched to the exhibitions, visits and milestones along the way. We’ll keep adding to this space as our journey grows."
            className="mb-10 md:mb-12"
          />
          <GalleryGrid images={gallery as GalleryImage[]} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
