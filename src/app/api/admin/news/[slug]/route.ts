import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM news_articles WHERE slug=? LIMIT 1", [slug]
    ) as [Array<Record<string, unknown>>, unknown];
    if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ article: rows[0] });
  } catch (err) {
    console.error("admin news GET slug error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    const body = await req.json();
    const { title, excerpt, content, category, author, thumbnail_url, related_brand, is_featured } = body;
    await pool.execute(
      `UPDATE news_articles SET title=?, excerpt=?, content=?, category=?, author=?,
       thumbnail_url=?, related_brand=?, is_featured=? WHERE slug=?`,
      [title, excerpt || null, content || null, category || "news", author || "Editorial Team",
       thumbnail_url || null, related_brand || null, is_featured ? 1 : 0, slug]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin news PATCH error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    await pool.execute("DELETE FROM news_articles WHERE slug=?", [slug]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin news DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
