import { Journey } from "@/components/journey/journey";
import { HomeSections } from "@/components/home/home-sections";

export default function HomePage() {
  return (
    <>
      {/* Scroll-driven 3D shipment journey (replaces the static hero) */}
      <Journey />

      {/* Redesigned home sections — same copy and order as before */}
      <HomeSections />
    </>
  );
}
