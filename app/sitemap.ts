import type { MetadataRoute } from "next";

import { allRoutes, siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-07-10");

  const priorities: Record<string, number> = {
    "/": 1,
    "/products": 0.9,
    "/contact": 0.9,
    "/about": 0.8,
    "/global-presence": 0.8,
  };

  return allRoutes.map((route) => ({
    url: `${siteConfig.url}${route === "/" ? "" : route}`,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: priorities[route] ?? 0.7,
  }));
}
