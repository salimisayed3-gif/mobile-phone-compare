import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [[devices], [brands], [articles], [users], [views]] = await Promise.all([
      pool.execute("SELECT COUNT(*) as total FROM devices") as Promise<[Array<{ total: number }>, unknown]>,
      pool.execute("SELECT COUNT(*) as total FROM brands") as Promise<[Array<{ total: number }>, unknown]>,
      pool.execute("SELECT COUNT(*) as total FROM news_articles") as Promise<[Array<{ total: number }>, unknown]>,
      pool.execute("SELECT COUNT(*) as total FROM users") as Promise<[Array<{ total: number }>, unknown]>,
      pool.execute("SELECT COALESCE(SUM(views),0) as total FROM news_articles") as Promise<[Array<{ total: number }>, unknown]>,
    ]);

    const [recentArticles] = await pool.execute(
      "SELECT id, slug, title, category, views, published_at FROM news_articles ORDER BY published_at DESC LIMIT 5"
    ) as [Array<Record<string, unknown>>, unknown];

    const [recentUsers] = await pool.execute(
      "SELECT id, name, email, created_at FROM users ORDER BY created_at DESC LIMIT 5"
    ) as [Array<Record<string, unknown>>, unknown];

    const [brandCounts] = await pool.execute(
      `SELECT b.name, COUNT(d.id) as count FROM brands b
       LEFT JOIN devices d ON d.brand_id = b.id GROUP BY b.id ORDER BY count DESC LIMIT 8`
    ) as [Array<{ name: string; count: number }>, unknown];

    const [catCounts] = await pool.execute(
      "SELECT category, COUNT(*) as count FROM news_articles GROUP BY category"
    ) as [Array<{ category: string; count: number }>, unknown];

    return NextResponse.json({
      stats: {
        devices: devices[0]?.total || 0,
        brands: brands[0]?.total || 0,
        articles: articles[0]?.total || 0,
        users: users[0]?.total || 0,
        views: views[0]?.total || 0,
      },
      recentArticles,
      recentUsers,
      brandCounts,
      catCounts,
    });
  } catch (err) {
    console.error("dashboard error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
