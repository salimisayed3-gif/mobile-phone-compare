import type { MetadataRoute } from "next";
import pool from "@/lib/db";

const BASE = "https://mobilephonecompare.com";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/phone-finder`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/top-10`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/brands`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/news`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE}/upcoming`, lastModified: new Date(), changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/compare`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const [devices] = await pool.execute(
      "SELECT gsmarena_url, scraped_at FROM devices ORDER BY scraped_at DESC LIMIT 10000"
    ) as [Array<{ gsmarena_url: string; scraped_at: Date }>, unknown];

    const deviceRoutes: MetadataRoute.Sitemap = devices.map(d => {
      const m = d.gsmarena_url.match(/\/([^/]+)\.php$/);
      const slug = m ? m[1] : null;
      if (!slug) return null;
      return { url: `${BASE}/phone/${slug}`, lastModified: d.scraped_at || new Date(), changeFrequency: "monthly" as const, priority: 0.6 };
    }).filter(Boolean) as MetadataRoute.Sitemap;

    const [articles] = await pool.execute(
      "SELECT slug, published_at FROM news_articles ORDER BY published_at DESC"
    ) as [Array<{ slug: string; published_at: Date }>, unknown];

    const articleRoutes: MetadataRoute.Sitemap = articles.map(a => ({
      url: `${BASE}/news/${a.slug}`,
      lastModified: a.published_at || new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const [brands] = await pool.execute(
      "SELECT name FROM brands ORDER BY name"
    ) as [Array<{ name: string }>, unknown];

    const brandRoutes: MetadataRoute.Sitemap = brands.map(b => ({
      url: `${BASE}/phone-finder?brand=${encodeURIComponent(b.name)}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    return [...staticRoutes, ...deviceRoutes, ...articleRoutes, ...brandRoutes];
  } catch {
    return staticRoutes;
  }
}
