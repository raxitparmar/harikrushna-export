import company from "@/data/company.json";
import { siteConfig } from "@/lib/site";

/** Renders JSON-LD structured data. Server component. */
export function StructuredData() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.legalName,
    alternateName: company.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/icon.png`,
    description: company.metaDescription,
    foundingDate: company.established,
    email: company.contact.email,
    telephone: company.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.contact.address,
      addressLocality: company.contact.city,
      addressCountry: company.contact.country,
    },
    sameAs: Object.values(company.social),
    areaServed: "Worldwide",
    knowsAbout: [
      "Agricultural exports",
      "Rice export",
      "Spice export",
      "Pulses export",
      "Food trade",
    ],
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: company.name,
    url: siteConfig.url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
    </>
  );
}

/** Reusable breadcrumb JSON-LD for inner pages. */
export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteConfig.url}${item.url}`,
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
