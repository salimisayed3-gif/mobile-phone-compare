import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const page_key = req.nextUrl.searchParams.get("page_key") || "";
  try {
    if (page_key) {
      const [rows] = await pool.execute(
        "SELECT * FROM seo_meta WHERE page_key=? LIMIT 1", [page_key]
      ) as [Array<Record<string, unknown>>, unknown];
      return NextResponse.json({ meta: rows[0] || null });
    }
    const [rows] = await pool.execute(
      "SELECT id, page_key, title, description, keywords, noindex, updated_at FROM seo_meta ORDER BY updated_at DESC"
    ) as [Array<Record<string, unknown>>, unknown];
    return NextResponse.json({ metas: rows });
  } catch (err) {
    console.error("admin seo GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json();
    const {
      page_key, title, description, keywords, og_title, og_image, canonical, json_ld,
      noindex, twitter_card, twitter_title, twitter_description, twitter_image, schema_type,
    } = b;
    if (!page_key) return NextResponse.json({ error: "page_key required" }, { status: 400 });
    await pool.execute(
      `INSERT INTO seo_meta
         (page_key, title, description, keywords, og_title, og_image, canonical, json_ld,
          noindex, twitter_card, twitter_title, twitter_description, twitter_image, schema_type)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         title=VALUES(title), description=VALUES(description), keywords=VALUES(keywords),
         og_title=VALUES(og_title), og_image=VALUES(og_image), canonical=VALUES(canonical),
         json_ld=VALUES(json_ld), noindex=VALUES(noindex), twitter_card=VALUES(twitter_card),
         twitter_title=VALUES(twitter_title), twitter_description=VALUES(twitter_description),
         twitter_image=VALUES(twitter_image), schema_type=VALUES(schema_type)`,
      [
        page_key, title||null, description||null, keywords||null,
        og_title||null, og_image||null, canonical||null, json_ld||null,
        noindex ? 1 : 0,
        twitter_card||null, twitter_title||null, twitter_description||null,
        twitter_image||null, schema_type||null,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin seo POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
