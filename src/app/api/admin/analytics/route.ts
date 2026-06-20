import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [[totalViews], [totalSearches], topArticles, topSearches, topDevices, viewsByCategory, devicesByBrand] =
      await Promise.all([
        pool.execute("SELECT COALESCE(SUM(views),0) as total FROM news_articles") as Promise<[Array<{ total: number }>, unknown]>,
        pool.execute("SELECT COUNT(*) as total FROM search_logs") as Promise<[Array<{ total: number }>, unknown]>,
        pool.execute(
          "SELECT slug, title, category, views FROM news_articles ORDER BY views DESC LIMIT 10"
        ) as Promise<[Array<Record<string, unknown>>, unknown]>,
        pool.execute(
          "SELECT query, COUNT(*) as count FROM search_logs GROUP BY query ORDER BY count DESC LIMIT 15"
        ) as Promise<[Array<Record<string, unknown>>, unknown]>,
        pool.execute(
          `SELECT d.name, d.gsmarena_url, b.name as brand, ds.fans, ds.rating
           FROM devices d JOIN brands b ON b.id=d.brand_id
           LEFT JOIN device_specs ds ON ds.device_id=d.id
           WHERE ds.fans IS NOT NULL AND ds.fans != ''
           ORDER BY CAST(REPLACE(REPLACE(ds.fans,'K','000'),'M','000000') AS UNSIGNED) DESC LIMIT 10`
        ) as Promise<[Array<Record<string, unknown>>, unknown]>,
        pool.execute(
          "SELECT category, SUM(views) as total_views, COUNT(*) as count FROM news_articles GROUP BY category ORDER BY total_views DESC"
        ) as Promise<[Array<Record<string, unknown>>, unknown]>,
        pool.execute(
          "SELECT b.name, COUNT(d.id) as count FROM brands b LEFT JOIN devices d ON d.brand_id=b.id GROUP BY b.id ORDER BY count DESC LIMIT 10"
        ) as Promise<[Array<Record<string, unknown>>, unknown]>,
      ]);

    return NextResponse.json({
      stats: {
        totalViews: totalViews[0]?.total || 0,
        totalSearches: totalSearches[0]?.total || 0,
      },
      topArticles,
      topSearches,
      topDevices,
      viewsByCategory,
      devicesByBrand,
    });
  } catch (err) {
    console.error("admin analytics error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
