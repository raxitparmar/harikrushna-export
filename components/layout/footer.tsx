import Link from "next/link";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
} from "lucide-react";

import company from "@/data/company.json";
import { footerNav } from "@/lib/site";
import { Logo } from "@/components/common/logo";

const socialIcons = {
  linkedin: Linkedin,
  twitter: Twitter,
  facebook: Facebook,
  instagram: Instagram,
} as const;

export function Footer() {
  const year = 2026;
  return (
    <footer className="relative overflow-hidden border-t border-border bg-navy-950 text-white/80">
      <div className="pointer-events-none absolute inset-0 opacity-[0.12]">
        <div className="absolute inset-0 bg-grid-fade [background-size:44px_44px]" />
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-ocean/40 blur-3xl" />
      </div>

      <div className="container-wide relative">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:py-20">
          {/* Brand */}
          <div>
            <Logo variant="dark" height={44} />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
              Your trusted international partner for premium Indian grains,
              authentic spices, pulses, and oilseeds, exported worldwide with
              strict quality assurance.
            </p>
          </div>

          {/* Nav columns */}
          {footerNav.map((col) => (
            <div key={col.title}>
              <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-white/60 transition-colors hover:text-white"
                    >
                      {link.label}
                      <ArrowUpRight className="size-3 opacity-0 transition-all group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact strip */}
        <div className="grid gap-6 border-t border-white/10 py-8 sm:grid-cols-3">
          <a
            href={`mailto:${company.contact.email}`}
            className="group flex items-center gap-3 text-sm"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-white/5 text-ocean-200">
              <Mail className="size-4.5" />
            </span>
            <span>
              <span className="block text-xs text-white/40">Email</span>
              <span className="text-white/80 transition-colors group-hover:text-white">
                {company.contact.email}
              </span>
            </span>
          </a>
          <a
            href={`tel:${company.contact.phone.replace(/\s/g, "")}`}
            className="group flex items-center gap-3 text-sm"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-white/5 text-ocean-200">
              <Phone className="size-4.5" />
            </span>
            <span>
              <span className="block text-xs text-white/40">Phone</span>
              <span className="text-white/80 transition-colors group-hover:text-white">
                {company.contact.phone}
              </span>
            </span>
          </a>
          <div className="flex items-start gap-3 text-sm">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/5 text-ocean-200">
              <MapPin className="size-4.5" />
            </span>
            <span>
              <span className="block text-xs text-white/40">Head Office</span>
              <span className="not-italic text-white/80">
                {company.contact.address}, {company.contact.city},{" "}
                {company.contact.country}
              </span>
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 sm:flex-row">
          <p className="text-xs text-white/40">
            © {year} {company.legalName}. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            {(Object.keys(socialIcons) as (keyof typeof socialIcons)[]).map(
              (key) => {
                const SocialIcon = socialIcons[key];
                return (
                  <a
                    key={key}
                    href={company.social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={key}
                    className="grid size-9 place-items-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-ocean hover:text-white"
                  >
                    <SocialIcon className="size-4" />
                  </a>
                );
              },
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
