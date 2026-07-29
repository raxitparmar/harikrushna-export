import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";

import company from "@/data/company.json";
import { pageMetadata } from "@/lib/seo";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { BreadcrumbJsonLd } from "@/components/common/structured-data";
import { PageHero } from "@/components/common/page-hero";
import { ContactForm } from "@/components/sections/contact-form";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Talk to the Harikrushna Exports desk about pricing, samples and your next shipment. Email, phone or WhatsApp us — we reply within one business day.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; product?: string }>;
}) {
  const sp = await searchParams;
  const { contact } = company;
  const telHref = `tel:${contact.phone.replace(/\s+/g, "")}`;

  const channels = [
    {
      icon: Mail,
      label: "General enquiries",
      value: contact.email,
      href: `mailto:${contact.email}`,
      hint: "For company, partnership and press",
    },
    {
      icon: Send,
      label: "Sales & quotations",
      value: contact.salesEmail,
      href: `mailto:${contact.salesEmail}`,
      hint: "Pricing, samples and export terms",
    },
    {
      icon: Phone,
      label: "Call the export desk",
      value: contact.phone,
      href: telHref,
      hint: "Mon–Sat, business hours (IST)",
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Chat with us instantly",
      href: `https://wa.me/${contact.whatsapp}`,
      hint: "Fastest response for urgent needs",
    },
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
      />

      <PageHero
        eyebrow="Contact"
        title="Let's talk about your next shipment"
        description="Whether you need a quote, a sample or a long-term supply partner, our export desk is ready to help. Share a few details and we'll respond within one business day."
        crumbs={[{ label: "Contact" }]}
      >
        <div className="flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-soft">
            <Clock className="size-4 text-ocean" />
            Replies within one business day
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-soft">
            <ShieldCheck className="size-4 text-emerald" />
            APEDA · FSSAI certified exporter
          </span>
        </div>
      </PageHero>

      {/* Form + contact details */}
      <section className="section-padding">
        <div className="container-wide grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          {/* Left — form */}
          <div>
            <SectionHeading
              align="left"
              eyebrow={sp.type === "quote" ? "Request a Quote" : "Send a Message"}
              title={
                sp.type === "quote"
                  ? "Tell us what you need and where it's headed"
                  : "Start the conversation"
              }
              description="Complete the form and the right specialist will get back to you with pricing, availability and next steps — no obligation."
              className="mb-8"
            />
            <Reveal variant="up" delay={0.05}>
              <ContactForm defaultType={sp.type} defaultProduct={sp.product} />
            </Reveal>
          </div>

          {/* Right — contact details */}
          <div className="flex flex-col gap-6 lg:pt-2">
            <Reveal variant="up" delay={0.05}>
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-7">
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Reach us directly
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Prefer to talk on your own terms? Use any of the channels below.
                </p>
                <ul className="mt-6 flex flex-col gap-2">
                  {channels.map((channel) => {
                    const external = channel.href.startsWith("http");
                    return (
                      <li key={channel.label}>
                        <Link
                          href={channel.href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                          className="group flex items-start gap-4 rounded-2xl border border-transparent p-3 transition-colors hover:border-border hover:bg-secondary/40"
                        >
                          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ocean/10 text-ocean transition-colors group-hover:bg-ocean group-hover:text-white">
                            <channel.icon className="size-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-medium uppercase tracking-wide text-muted-foreground">
                              {channel.label}
                            </span>
                            <span className="mt-0.5 block break-words font-medium text-foreground group-hover:text-ocean">
                              {channel.value}
                            </span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {channel.hint}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>

            {/* Address */}
            <Reveal variant="up" delay={0.1}>
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-7">
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
                    <MapPin className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      Head office
                    </h3>
                    <address className="mt-1.5 not-italic text-sm leading-relaxed text-muted-foreground">
                      {contact.address}
                      <br />
                      {contact.city}
                      <br />
                      {contact.country}
                    </address>
                    <Link
                      href={contact.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-ocean hover:underline"
                    >
                      Get directions
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Working hours */}
            <Reveal variant="up" delay={0.15}>
              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy-900/5 text-navy-900 dark:bg-white/10 dark:text-white">
                    <Clock className="size-5" />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    Working hours
                  </h3>
                </div>
                <ul className="mt-5 flex flex-col divide-y divide-border/70">
                  {contact.hours.map((slot) => (
                    <li
                      key={slot.day}
                      className="flex items-center justify-between gap-4 py-2.5 text-sm"
                    >
                      <span className="font-medium text-foreground">
                        {slot.day}
                      </span>
                      <span className="text-muted-foreground">{slot.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <SectionHeading
            eyebrow="Find Us"
            title="Located in Gujarat, India's export gateway"
            description="Our grading, cleaning and packaging facility sits within the GIDC industrial estate near Ahmedabad — minutes from major dry ports and the Mundra shipping corridor."
            className="mb-12"
          />
          <Reveal variant="up" delay={0.05}>
            <div className="relative aspect-[16/7] overflow-hidden rounded-2xl border border-border shadow-card">
              <iframe
                src={contact.mapEmbed}
                title={`Map showing ${company.name} in ${contact.city}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Prefer to skip the form?"
        description="Message our export desk on WhatsApp for the fastest reply, or email our sales team directly for pricing and samples."
        primaryLabel="Chat on WhatsApp"
        primaryHref={`https://wa.me/${contact.whatsapp}`}
        secondaryLabel="Browse Products"
        secondaryHref="/products"
      />
    </>
  );
}
