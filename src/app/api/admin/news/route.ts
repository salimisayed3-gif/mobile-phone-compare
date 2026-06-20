import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 20)));
  const offset = (page - 1) * limit;
  const search = sp.get("search") || "";

  try {
    const where = search ? "WHERE title LIKE ? OR author LIKE ?" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM news_articles ${where}`, params
    ) as [Array<{ total: number }>, unknown];

    const [rows] = await pool.execute(
      `SELECT id, slug, title, category, author, thumbnail_url, is_featured, views, published_at
       FROM news_articles ${where} ORDER BY published_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    ) as [Array<Record<string, unknown>>, unknown];

    return NextResponse.json({ articles: rows, total: countRows[0]?.total || 0, page, limit });
  } catch (err) {
    console.error("admin news GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { slug, title, excerpt, content, category, author, thumbnail_url, related_brand, is_featured } = body;
    if (!slug || !title) return NextResponse.json({ error: "slug and title required" }, { status: 400 });

    await pool.execute(
      `INSERT INTO news_articles (slug, title, excerpt, content, category, author, thumbnail_url, related_brand, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title=VALUES(title), excerpt=VALUES(excerpt), content=VALUES(content),
         category=VALUES(category), author=VALUES(author), thumbnail_url=VALUES(thumbnail_url),
         related_brand=VALUES(related_brand), is_featured=VALUES(is_featured)`,
      [slug, title, excerpt || null, content || null, category || "news",
       author || "Editorial Team", thumbnail_url || null, related_brand || null, is_featured ? 1 : 0]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin news POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
