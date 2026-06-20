import type { Metadata } from "next";
import pool from "@/lib/db";
import { getSeoMeta, buildMetadata } from "@/lib/seo";
import ArticlePageClient from "./_ArticlePageClient";

const BASE = "https://mobilephonecompare.com";

async function getArticle(slug: string) {
  try {
    const [rows] = await pool.execute(
      "SELECT slug, title, excerpt, category, author, thumbnail_url, related_brand, published_at FROM news_articles WHERE slug=? LIMIT 1",
      [slug]
    ) as [Array<Record<string, unknown>>, unknown];
    return rows[0] || null;
  } catch { return null; }
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const [article, seoMeta] = await Promise.all([
    getArticle(slug),
    getSeoMeta(`news:${slug}`),
  ]);
  if (!article) return { title: "Article Not Found" };

  const title = article.title as string;
  const description = (article.excerpt as string) || `Read this ${article.category} article on MobilePhoneCompare.`;
  const defaultKeywords = [
    title, article.category as string,
    article.related_brand as string || "",
    "smartphone news", "mobile phone review", "MobilePhoneCompare",
  ].filter(Boolean).join(", ");

  return buildMetadata(seoMeta, {
    title: `${title} | MobilePhoneCompare`,
    description,
    canonical: `${BASE}/news/${slug}`,
    ogImage: (article.thumbnail_url as string) || undefined,
    keywords: defaultKeywords,
    type: "article",
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ArticlePageClient slug={slug} />;
}
