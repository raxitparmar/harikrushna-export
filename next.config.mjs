/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // Cloudflare Workers can't run Next's default (sharp) image optimizer.
    // Our images are already optimized (WebP / sized Unsplash URLs), so serve as-is.
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Addresses from the old WordPress site, sent to their new pages so Google
  // results, bookmarks and shared links keep working after the domain switch.
  // A trailing slash (/contact-us/) is stripped by Next first, then this applies.
  async redirects() {
    const to = (destination, sources) =>
      sources.map((source) => ({ source, destination, permanent: true }));
    return [
      ...to("/contact", ["/contact-us"]),
      ...to("/products", [
        "/product/:path*",
        "/product-category/:path*",
        "/product-tag/:path*",
        "/shop",
        // 2021 product pages that sat at the top level
        "/maida-white-flour",
        "/whole-wheat-flour",
        "/turmeric-finger",
        "/fennel-seeds",
        "/ajwain",
        "/java",
        "/non-basmati-rice",
        "/cardamom",
        "/bold",
        "/black-pepper",
        "/cinnamon-sticks",
        "/corriander-seeds",
        "/cloves",
        "/sesame-seeds",
        "/turmeric-powder",
        "/parboiled-rice",
        "/cumin-seeds",
      ]),
      // Blog, demo portfolio, shop-account and archive pages have no counterpart.
      ...to("/", [
        "/home",
        "/blog",
        "/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug*",
        "/category/:path*",
        "/tag/:path*",
        "/author/:path*",
        "/portfolio/:path*",
        "/cart",
        "/checkout",
        "/my-account/:path*",
        "/wishlist",
      ]),
    ];
  },
};

export default nextConfig;

// Enables Cloudflare bindings during local `next dev`. No-op in production builds.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
