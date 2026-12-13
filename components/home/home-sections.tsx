import authorities from "@/data/authorities.json";
import type { Authority } from "@/lib/types";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { HomeMotion } from "./motion-provider";
import { GlobalNetwork } from "./global-network";
import { AboutSection } from "./about-section";
import { ProductsShowcase } from "./products-showcase";
import { WhySection } from "./why-section";
import { StatsSection } from "./stats-section";
import { ProcessSection } from "./process-section";
import { QualitySection } from "./quality-section";
import { ServicesSection } from "./services-section";
import { NewsSection } from "./news-section";
import { FinalCta } from "./final-cta";

/**
 * Everything on the home page below the hero, in page order.
 * Usage (app/page.tsx): <Hero3D /> followed by <HomeSections />.
 */
export function HomeSections() {
  return (
    <HomeMotion>
      <GlobalNetwork />
      <LogoMarquee
        logos={authorities as Authority[]}
        label="Registered & recognised by India's leading export & trade authorities"
      />
      <AboutSection />
      <ProductsShowcase />
      <WhySection />
      <StatsSection />
      <ProcessSection />
      <QualitySection />
      <ServicesSection />
      <NewsSection />
      <FinalCta />
    </HomeMotion>
  );
}
