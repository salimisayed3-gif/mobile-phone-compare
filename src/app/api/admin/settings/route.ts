import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

const SETTING_KEYS = [
  "site_name", "site_tagline", "contact_email", "footer_text", "maintenance_mode",
  "og_default_image", "google_analytics_id",
];

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const placeholders = SETTING_KEYS.map(() => "?").join(",");
    const [rows] = await pool.execute(
      `SELECT key_name, value FROM site_settings WHERE key_name IN (${placeholders})`,
      SETTING_KEYS
    ) as [Array<{ key_name: string; value: string }>, unknown];
    const settings: Record<string, string> = {};
    rows.forEach(r => { settings[r.key_name] = r.value; });
    return NextResponse.json({ settings });
  } catch (err) {
    console.error("admin settings GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    for (const key of SETTING_KEYS) {
      if (key in body) {
        await pool.execute(
          "INSERT INTO site_settings (key_name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value=VALUES(value)",
          [key, body[key] ?? ""]
        );
      }
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin settings POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
