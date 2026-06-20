import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const [rows] = await pool.execute(
      "SELECT value FROM site_settings WHERE key_name='robots_txt'"
    ) as [Array<{ value: string }>, unknown];
    return NextResponse.json({ content: rows[0]?.value || "" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { content } = await req.json();
    await pool.execute(
      "INSERT INTO site_settings (key_name, value) VALUES ('robots_txt', ?) ON DUPLICATE KEY UPDATE value=VALUES(value)",
      [content || ""]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
