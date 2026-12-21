import type { MetadataRoute } from "next";
import { getConfig } from "@/lib/client-config";
import { getAllPosts } from "@/lib/blog";
import { COMPARISONS, INDUSTRIES, REVIEWS_PAGE } from "@/content/compare";

const config = getConfig();
const BASE_URL = `https://${config.domain}`;

// Only cities whose /seo/[city] returns 200. The others still 301 to /locations
// (see next.config.mjs), and a sitemap must list final 200 URLs only — declaring
// redirects wastes crawl budget and sends mixed indexing signals. Verified live
// 2026-07-22: these 12 serve 200; mississauga/brampton/north-york/ottawa/windsor/
// richmond-hill/edmonton/vancouver/calgary/london still redirect and are excluded.
// Only cities whose /seo/<city> URL returns 200 belong here — a sitemap must
// never list a redirecting URL. Expanded 2026-07-23 with the nine cities
// un-shadowed in next.config.mjs (they render real pages).
export const SEO_CITIES = [
  "toronto", "burnaby", "victoria", "surrey", "halifax", "oshawa",
  "barrie", "vaughan", "kitchener", "saskatoon", "montreal", "ladner",
  "brampton", "mississauga", "north-york",
  "calgary", "vancouver", "ottawa", "edmonton", "london", "windsor",
];

// Stable content date for the evergreen marketing pages. Using new Date() here
// stamped every single fetch with "modified just now", which trains Google to
// distrust lastmod and wastes crawl budget re-checking unchanged pages.
// Bump this only when these pages genuinely change. Blog posts keep their own
// frontmatter dates and are unaffected.
const CONTENT_UPDATED = new Date("2026-08-29T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = CONTENT_UPDATED;

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/who-we-are`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/our-story`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/portfolio`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/careers`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/testimonials`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/blog/web-design`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/blog/seo`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/blog/digital-marketing`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    // Its own date, not CONTENT_UPDATED: the page did not exist on 2026-08-29.
    // Move it when the list of known fake addresses changes.
    { url: `${BASE_URL}/verify`, lastModified: new Date("2026-09-24T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/web-design-company`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/web-design-agency`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/web-designers-near-me`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/mobile-web-design-in-toronto`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/ecommerce-website-design-toronto`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/seo`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    // Its own date: the page did not exist on 2026-08-29.
    { url: `${BASE_URL}/web-design-packages`, lastModified: new Date("2026-10-16T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/seo-packages`, lastModified: new Date("2026-10-17T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.9 },
    // Its own date: the page was created on 2026-11-18.
    { url: `${BASE_URL}/free-website-mockup`, lastModified: new Date("2026-11-18T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.9 },
    // Its own date: the page was created on 2026-11-26 (SEO pages' free-audit offer).
    { url: `${BASE_URL}/free-seo-audit`, lastModified: new Date("2026-11-26T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.9 },
    // Its own date: the page was created on 2026-11-23 (pharmacy outreach).
    { url: `${BASE_URL}/pharmacy-seo`, lastModified: new Date("2026-11-23T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.8 },
    // Its own date: the hub did not exist on 2026-08-29.
    { url: `${BASE_URL}/industries`, lastModified: new Date("2026-10-19T00:00:00.000Z"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/sitemap`, lastModified: now, changeFrequency: "weekly", priority: 0.3 },
  ];

  // The bottom-of-funnel pages carry their own `reviewedOn`, moved only by a
  // real re-check of every source on the page (see src/content/compare/types.ts),
  // so it is the one honest lastModified they can have.
  const moneyPages: MetadataRoute.Sitemap = [
    REVIEWS_PAGE,
    ...Object.values(COMPARISONS),
    ...Object.values(INDUSTRIES),
  ].map((page) => ({
    url: `${BASE_URL}/${page.slug}`,
    lastModified: new Date(page.reviewedOn),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const servicePages: MetadataRoute.Sitemap = config.services.map((service) => ({
    url: `${BASE_URL}/services/${service.slug}`,
    // /maintenance was merged into this page on 2026-12-21.
    lastModified: service.slug === "website-maintenance" ? new Date("2026-12-21T00:00:00.000Z") : now,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  // Their own date: the package grid went onto every location page on
  // 2026-10-16 (ebe8324). Move it only when these pages change again.
  // Pages rewritten since then carry their own date here.
  const locationRewritten: Record<string, string> = {
    toronto: "2026-11-10", // web design services + GTA focus, SEO intent moved to /seo/toronto
    surrey: "2026-11-10", // SEO sections moved out to /seo/surrey
    calgary: "2026-11-19", // own page: remote process, Alberta GST, areas, no template copy
  };
  const locationPages: MetadataRoute.Sitemap = config.cities.map((city) => ({
    url: `${BASE_URL}/locations/${city.slug}`,
    lastModified: new Date(`${locationRewritten[city.slug] ?? "2026-10-16"}T00:00:00.000Z`),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const seoCityPages: MetadataRoute.Sitemap = SEO_CITIES.map((city) => ({
    url: `${BASE_URL}/seo/${city}`,
    // London was rewritten on 2026-12-21.
    lastModified: city === "london" ? new Date("2026-12-21T00:00:00.000Z") : now,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const blogPosts: MetadataRoute.Sitemap = getAllPosts().map((post) => {
    const d = new Date(post.date);
    return {
      url: `${BASE_URL}/blog/${post.slug}`,
      lastModified: isNaN(d.getTime()) ? now : d,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    };
  });

  return [...staticPages, ...moneyPages, ...servicePages, ...locationPages, ...seoCityPages, ...blogPosts];
}
