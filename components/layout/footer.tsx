import Link from "next/link";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  MapPin,
  Twitter,
} from "lucide-react";

import company from "@/data/company.json";
import countries from "@/data/countries.json";
import { deskHours, footerNav } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/logo";
import { BackToTop } from "@/components/layout/footer-live";

const socialIcons = {
  linkedin: Linkedin,
  twitter: Twitter,
  facebook: Facebook,
  instagram: Instagram,
} as const;

/* Destination ticker: every market except India (the origin). One loop of the ticker must
   hold an even number of names so the filled/outlined alternation is seamless at the wrap. */
const destinations = countries.filter((c) => c.code !== "IN").map((c) => c.name);
const tickerLoop = destinations.length % 2 ? [...destinations, ...destinations] : destinations;

const chip =
  "inline-flex items-center gap-2 rounded-full border border-white/[0.12] px-3.5 py-2 text-[0.8125rem] tabular-nums text-white/80";

export function Footer() {
  const year = 2026;
  const { contact } = company;
  const coords = `${contact.geo.lat.toFixed(2)}° N · ${contact.geo.lng.toFixed(2)}° E`;

  return (
    <footer className="relative isolate overflow-hidden bg-navy-950 text-white/70">
      <div aria-hidden className="footer-lines pointer-events-none absolute inset-0 -z-20" />
      <Compass className="pointer-events-none absolute -right-[8.75rem] -top-[9.5rem] -z-10 size-[21rem] opacity-45 md:-right-[4.375rem] md:-top-[12.5rem] md:size-[32.5rem] md:opacity-100" />

      {/* Head office + direct contact: email, phone and the full postal address (opens directions) */}
      <div className="container-wide">
        <div className="grid gap-9 pb-14 pt-20 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:pt-24">
          <div>
            <p className="eyebrow text-ocean-300">
              <span aria-hidden className="h-px w-7 bg-current opacity-70" />
              Head office
            </p>
            <h2 className="mt-4 font-display text-[2.75rem]/[1] font-extrabold tracking-[-0.035em] text-white sm:text-[3.75rem]/[0.98] lg:text-[4.5rem]/[0.98]">
              Halvad, Gujarat
              <span className="block text-white/30">India</span>
            </h2>
            <div className="mt-7 flex flex-wrap gap-2">
              <a
                href={contact.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(chip, "transition-colors hover:border-white/30 hover:text-white")}
              >
                <MapPin className="size-3.5" aria-hidden />
                {coords}
              </a>
            </div>
          </div>

          <div className="grid gap-2.5">
            <ContactCard
              href={`mailto:${contact.email}`}
              label="Write to us"
              value={contact.email}
            />
            <ContactCard
              href={`tel:${contact.phone.replace(/\s/g, "")}`}
              label={`Call / WhatsApp · ${deskHours.label}`}
              value={contact.phone}
            />
            <address className="not-italic">
              <ContactCard
                href={contact.mapUrl}
                external
                label="Head office · Get directions"
                value={`${contact.address}, ${contact.city}, ${contact.country}`}
                long
              />
            </address>
          </div>
        </div>
      </div>

      {/* Export destinations ticker */}
      <div className="group mask-fade-x overflow-hidden border-y border-white/10 py-5">
        <div
          className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={{ animationDuration: `${tickerLoop.length * 2.25}s` }}
        >
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-label={copy === 0 ? "Export destinations" : undefined}
              aria-hidden={copy === 1 || undefined}
              className="flex shrink-0"
            >
              {tickerLoop.map((name, i) => (
                <li
                  key={`${name}-${i}`}
                  className={cn(
                    "flex items-center whitespace-nowrap font-display text-xl/none font-extrabold tracking-[-0.01em] sm:text-2xl/none",
                    i % 2
                      ? "text-transparent [-webkit-text-stroke:1px_hsl(0_0%_100%/0.42)]"
                      : "text-white/85",
                  )}
                >
                  {name}
                  <span aria-hidden className="mx-6 size-[7px] rounded-full bg-emerald-400 sm:mx-7" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Brand + sitemap */}
      <div className="container-wide">
        <div className="grid gap-11 pb-10 pt-14 lg:grid-cols-[1.1fr_2fr] lg:gap-16">
          <div>
            <Logo variant="dark" height={44} />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
              Your trusted international partner for premium Indian grains,
              authentic spices, pulses, and oilseeds, exported worldwide with
              strict quality assurance.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {(Object.keys(socialIcons) as (keyof typeof socialIcons)[]).map((key) => {
                const SocialIcon = socialIcons[key];
                return (
                  <a
                    key={key}
                    href={company.social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={key}
                    className="grid size-[38px] place-items-center rounded-full border border-white/15 text-white/65 transition-colors hover:border-emerald-400 hover:bg-white/5 hover:text-white"
                  >
                    <SocialIcon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3">
            {footerNav.map((col) => (
              <div key={col.title}>
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-white">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="group/link inline-flex items-center gap-1 text-sm text-white/60 transition-colors hover:text-white"
                      >
                        {link.label}
                        <ArrowUpRight className="size-3 -translate-x-0.5 translate-y-0.5 opacity-0 transition-all group-hover/link:translate-x-0 group-hover/link:translate-y-0 group-hover/link:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs leading-relaxed text-white/40">
            © {year} {company.legalName}. All rights reserved.
          </div>
          <BackToTop />
        </div>
      </div>

      <div aria-hidden className="footer-wordmark motion-reduce:animate-none">
        HARIKRUSHNA
      </div>
    </footer>
  );
}

function ContactCard({
  href,
  label,
  value,
  external = false,
  long = false,
}: {
  href: string;
  label: string;
  value: string;
  /** opens in a new tab (e.g. Google Maps) */
  external?: boolean;
  /** multi-line value (the postal address): slightly smaller, comfortable line height */
  long?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center justify-between gap-4 rounded-[1.125rem] border border-white/10 bg-navy-900/80 py-[1.125rem] pl-[1.375rem] pr-5 backdrop-blur-sm transition-colors hover:border-white/20 hover:bg-navy-800/90"
    >
      <span className="min-w-0">
        <span className="block text-[0.6875rem] uppercase tracking-[0.16em] text-white/45">
          {label}
        </span>
        <span
          className={cn(
            "mt-1 block break-words font-display font-bold text-white",
            long ? "text-[0.9375rem]/[1.45] sm:text-base/[1.45]" : "text-base sm:text-lg",
          )}
        >
          {value}
        </span>
      </span>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500 text-white transition-transform duration-300 group-hover:rotate-45">
        <ArrowUpRight className="size-4" aria-hidden />
      </span>
    </a>
  );
}

/** Decorative compass: a slowly turning ring of degree ticks and a needle swaying around west. */
function Compass({ className }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const major = i % 6 === 0;
    const a = (i * 5 * Math.PI) / 180;
    const r1 = major ? 240 : 252;
    const r2 = 266;
    const p = (r: number) => [+(280 + r * Math.sin(a)).toFixed(1), +(280 - r * Math.cos(a)).toFixed(1)];
    const [x1, y1] = p(r1);
    const [x2, y2] = p(r2);
    return { major, x1, y1, x2, y2 };
  });
  const turning = "[transform-box:view-box] [transform-origin:280px_280px]";

  return (
    <svg viewBox="0 0 560 560" aria-hidden className={className}>
      <g fill="none" stroke="hsl(0 0% 100% / 0.09)">
        <circle cx="280" cy="280" r="272" />
        <circle cx="280" cy="280" r="206" />
        <circle cx="280" cy="280" r="120" strokeDasharray="2 6" />
        <path d="M280 8V552M8 280H552M88 88L472 472M472 88L88 472" />
      </g>
      <g className={cn(turning, "animate-[spin_120s_linear_infinite] motion-reduce:animate-none")}>
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.major ? "hsl(0 0% 100% / 0.4)" : "hsl(0 0% 100% / 0.18)"}
          />
        ))}
      </g>
      <g className="fill-white/50 font-display text-sm font-extrabold" textAnchor="middle">
        <text x="280" y="66">N</text>
        <text x="496" y="285">E</text>
        <text x="280" y="506">S</text>
        <text x="64" y="285">W</text>
      </g>
      <g className={cn(turning, "[transform:rotate(-100deg)] animate-compass-needle motion-reduce:animate-none")}>
        <path d="M280 96 L292 280 L268 280Z" className="fill-emerald-500" />
        <path d="M280 464 L292 280 L268 280Z" fill="hsl(0 0% 100% / 0.22)" />
      </g>
      <circle cx="280" cy="280" r="6" fill="#fff" />
    </svg>
  );
}
