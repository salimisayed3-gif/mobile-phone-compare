import type { Metadata } from "next";
import pool from "@/lib/db";

const BASE = "https://mobilephonecompare.com";
const DEFAULT_OG = `${BASE}/og-default.jpg`;

export interface SeoMetaRow {
  page_key: string;
  title?: string;
  description?: string;
  keywords?: string;
  og_title?: string;
  og_image?: string;
  canonical?: string;
  json_ld?: string;
  noindex?: number;
  twitter_card?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image?: string;
  schema_type?: string;
}

export async function getSeoMeta(page_key: string): Promise<SeoMetaRow | null> {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM seo_meta WHERE page_key=? LIMIT 1",
      [page_key]
    ) as [SeoMetaRow[], unknown];
    return rows[0] || null;
  } catch {
    return null;
  }
}

/**
 * Build a Next.js Metadata object from a seo_meta row + sensible defaults.
 */
export function buildMetadata(
  meta: SeoMetaRow | null,
  defaults: {
    title: string;
    description: string;
    canonical?: string;
    ogImage?: string;
    keywords?: string;
    type?: "website" | "article";
  }
): Metadata {
  const title = meta?.title || defaults.title;
  const description = meta?.description || defaults.description;
  const keywords = meta?.keywords || defaults.keywords || undefined;
  const canonical = meta?.canonical || defaults.canonical || `${BASE}/`;
  const ogTitle = meta?.og_title || meta?.title || defaults.title;
  const ogImage = meta?.og_image || defaults.ogImage || DEFAULT_OG;
  const twitterCard = (meta?.twitter_card as "summary" | "summary_large_image" | "app" | "player") || "summary_large_image";
  const noIndex = !!meta?.noindex;

  const metadata: Metadata = {
    title,
    description,
    ...(keywords ? { keywords: keywords.split(",").map(k => k.trim()) } : {}),
    alternates: { canonical },
    openGraph: {
      title: ogTitle,
      description: meta?.og_title ? description : description,
      type: defaults.type || "website",
      url: canonical,
      siteName: "MobilePhoneCompare",
      images: [{ url: ogImage, width: 1200, height: 630, alt: ogTitle }],
    },
    twitter: {
      card: twitterCard,
      title: meta?.twitter_title || ogTitle,
      description: meta?.twitter_description || description,
      images: [meta?.twitter_image || ogImage],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : { robots: { index: true, follow: true } }),
  };

  return metadata;
}
