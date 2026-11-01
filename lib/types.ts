/**
 * Central data contract for Harikrushna Exports.
 * All /data/*.json files and components conform to these shapes.
 */

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  image: string;
  origin: string;
  availability: string;
  applications: string[];
  packaging: string[];
  moq: string;
  varieties: string[];
  specifications: { label: string; value: string }[];
  featured: boolean;
  badge?: string;
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
}

export interface ProductCategory {
  id: string;
  label: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  count: number;
  icon: string;
}

export interface Authority {
  slug: string;
  name: string;
  image: string;
  width: number;
  height: number;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  description: string;
  image?: string;
  year: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  country: string;
  countryCode: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface ProcessStep {
  step: number;
  title: string;
  description: string;
  icon: string;
  duration: string;
}

export interface Country {
  name: string;
  code: string;
  region: string;
  x: number; // % coordinate on the map (0-100)
  y: number; // % coordinate on the map (0-100)
  hub?: boolean;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  category: string;
  span: "tall" | "wide" | "normal";
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}

export interface Stat {
  id: string;
  value: number;
  suffix: string;
  label: string;
  icon: string;
}

export interface ValueProp {
  id: string;
  /** Optional short kicker shown above the title (e.g. "Transparency"). */
  label?: string;
  title: string;
  description: string;
  icon: string;
}

export interface Milestone {
  year: string;
  title: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  image: string;
  bio: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface Company {
  name: string;
  legalName: string;
  tagline: string;
  motto: string;
  founder: string;
  established: string;
  metaDescription: string;
  keywords: string[];
  about: {
    intro: string;
    whoWeAre: string;
    mission: string;
    vision: string;
    story: string[];
  };
  contact: {
    email: string;
    salesEmail: string;
    phone: string;
    phoneAlt: string;
    whatsapp: string;
    address: string;
    city: string;
    country: string;
    mapUrl: string;
    mapEmbed: string;
    hours: { day: string; time: string }[];
  };
  social: {
    linkedin: string;
    twitter: string;
    facebook: string;
    instagram: string;
  };
  stats: Stat[];
  values: ValueProp[];
  milestones: Milestone[];
  team: TeamMember[];
  services: Service[];
  certifications: string[];
  clients: string[];
}
