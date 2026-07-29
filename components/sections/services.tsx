import type { Service } from "@/lib/types";
import { Icon } from "@/components/common/icon";
import { SectionHeading } from "@/components/common/section-heading";
import { Stagger, StaggerItem } from "@/components/common/stagger";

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
              <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-ocean/30 hover:shadow-card">
                <span className="pointer-events-none absolute right-5 top-4 font-display text-5xl font-bold text-secondary transition-colors duration-500 group-hover:text-ocean/10">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative grid size-12 place-items-center rounded-xl bg-navy-900 text-white transition-transform duration-500 group-hover:scale-105">
                  <Icon name={service.icon} className="size-6" />
                </span>
                <h3 className="relative mt-5 font-display text-lg font-semibold tracking-tight">
                  {service.title}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
