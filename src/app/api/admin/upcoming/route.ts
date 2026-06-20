import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sp = req.nextUrl.searchParams;
  const search = sp.get("search") || "";
  try {
    const where = search ? "WHERE name LIKE ? OR brand LIKE ?" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    const [rows] = await pool.execute(
      `SELECT id, slug, name, brand, status, launch_quarter, expected_price, hype, created_at
       FROM upcoming_phones ${where} ORDER BY created_at DESC`,
      params
    ) as [Array<Record<string, unknown>>, unknown];
    return NextResponse.json({ upcoming: rows });
  } catch (err) {
    console.error("admin upcoming GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json();
    if (!b.slug || !b.name) return NextResponse.json({ error: "slug and name required" }, { status: 400 });
    await pool.execute(
      `INSERT INTO upcoming_phones (slug,name,brand,brand_color,expected_price,launch_quarter,launch_date,status,chipset,ram,camera,battery,display,hype,followers,description)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE name=VALUES(name),brand=VALUES(brand),brand_color=VALUES(brand_color),
         expected_price=VALUES(expected_price),launch_quarter=VALUES(launch_quarter),launch_date=VALUES(launch_date),
         status=VALUES(status),chipset=VALUES(chipset),ram=VALUES(ram),camera=VALUES(camera),
         battery=VALUES(battery),display=VALUES(display),hype=VALUES(hype),followers=VALUES(followers),description=VALUES(description)`,
      [b.slug,b.name,b.brand||null,b.brand_color||null,b.expected_price||null,b.launch_quarter||null,
       b.launch_date||null,b.status||"Rumored",b.chipset||null,b.ram||null,b.camera||null,
       b.battery||null,b.display||null,Number(b.hype)||0,b.followers||null,b.description||null]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin upcoming POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
