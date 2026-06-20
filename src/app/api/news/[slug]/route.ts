import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });

  try {
    const [rows] = await pool.execute(
      `SELECT id, slug, title, excerpt, content, category, author, thumbnail_url,
              related_brand, published_at, is_featured, views
       FROM news_articles WHERE slug = ? LIMIT 1`,
      [slug]
    ) as [Array<Record<string, unknown>>, unknown];

    if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await pool.execute(
      `UPDATE news_articles SET views = views + 1 WHERE slug = ?`,
      [slug]
    );

    return NextResponse.json({ article: rows[0] });
  } catch (err) {
    console.error("news/[slug] error:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
