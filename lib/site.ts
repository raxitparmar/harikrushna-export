import company from "@/data/company.json";

export const siteConfig = {
  name: company.legalName,
  shortName: company.name,
  tagline: company.tagline,
  description: company.metaDescription,
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.harikrushnaexports.com",
  ogImage: "/og.jpg",
  keywords: company.keywords,
  contact: company.contact,
  social: company.social,
};

export type NavChild = {
  label: string;
  href: string;
  description: string;
  icon: string;
};

export type NavItem = {
  label: string;
  href: string;
  children?: NavChild[];
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Company",
    href: "/about",
    children: [
      {
        label: "About Us",
        href: "/about",
        description: "Our story, mission and leadership.",
        icon: "Building2",
      },
      {
        label: "Why Choose Us",
        href: "/why-choose-us",
        description: "The Harikrushna advantage for global buyers.",
        icon: "Award",
      },
      {
        label: "Global Presence",
        href: "/global-presence",
        description: "Bringing Indian agriculture to global markets.",
        icon: "Globe2",
      },
      {
        label: "Quality Assurance",
        href: "/quality-assurance",
        description: "Farm-to-port food safety and standards.",
        icon: "ShieldCheck",
      },
    ],
  },
  {
    label: "Products",
    href: "/products",
    children: [
      {
        label: "All Products",
        href: "/products",
        description: "Browse our full agricultural catalogue.",
        icon: "LayoutGrid",
      },
      {
        label: "Export Process",
        href: "/export-process",
        description: "From inquiry to doorstep delivery.",
        icon: "Workflow",
      },
      {
        label: "Certificates",
        href: "/certificates",
        description: "Internationally recognised accreditations.",
        icon: "BadgeCheck",
      },
      {
        label: "Gallery",
        href: "/gallery",
        description: "Inside our facilities and shipments.",
        icon: "Images",
      },
    ],
  },
  { label: "Global Presence", href: "/global-presence" },
  { label: "FAQ", href: "/faq" },
];

/** Short form of the export-desk hours (mirrors company.json → contact.hours), shown on the footer's phone card. */
export const deskHours = {
  label: "Mon–Sat 9:30–19:00 IST",
};

export const footerNav = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Why Choose Us", href: "/why-choose-us" },
      { label: "Global Presence", href: "/global-presence" },
      { label: "Quality Assurance", href: "/quality-assurance" },
    ],
  },
  {
    title: "Trade",
    links: [
      { label: "Products", href: "/products" },
      { label: "Export Process", href: "/export-process" },
      { label: "Certificates", href: "/certificates" },
      { label: "Gallery", href: "/gallery" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Get a Quote", href: "/contact?type=quote" },
    ],
  },
];

export const allRoutes = [
  "/",
  "/about",
  "/products",
  "/why-choose-us",
  "/global-presence",
  "/quality-assurance",
  "/export-process",
  "/certificates",
  "/gallery",
  "/faq",
  "/contact",
];
