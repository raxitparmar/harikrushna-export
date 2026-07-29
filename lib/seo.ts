import type { Metadata } from "next";

import { siteConfig } from "./site";

export function pageMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
}: {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${siteConfig.url}${path}`;
  const desc = description ?? siteConfig.description;
  const ogTitle = title
    ? `${title} — ${siteConfig.shortName}`
    : `${siteConfig.shortName} — ${siteConfig.tagline}`;

  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description: desc,
      url,
      siteName: siteConfig.shortName,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: desc,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}
