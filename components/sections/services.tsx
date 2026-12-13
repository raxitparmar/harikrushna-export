import type { Service } from "@/lib/types";
import { Icon } from "@/components/common/icon";
import { SectionHeading } from "@/components/common/section-heading";
import { Stagger, StaggerItem } from "@/components/common/stagger";
import { CardIndex, FeatureCard } from "@/components/common/feature-card";

export function Services({
  services,
  heading = true,
}: {
  services: Service[];
  heading?: boolean;
}) {
  return (
    <section className="section-padding">
      <div className="container-wide">
        {heading && (
          <SectionHeading
            eyebrow="What We Offer"
            title="Flexible export services, built around you"
            description="From single-product bulk loads to consolidated mix containers and air-freighted fresh produce — we tailor the service to your market."
            className="mb-14"
          />
        )}

        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" amount={0.08}>
          {services.map((service, i) => (
            <StaggerItem key={service.id} className="h-full">
              <FeatureCard
                icon={<Icon name={service.icon} />}
                title={service.title}
                description={service.description}
                corner={<CardIndex n={i + 1} />}
              />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
