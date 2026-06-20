import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, Number(sp.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(sp.get("limit") || 30)));
  const offset = (page - 1) * limit;
  const search = sp.get("search") || "";
  const brand = sp.get("brand") || "";

  try {
    const wheres: string[] = [];
    const params: (string | number)[] = [];
    if (search) { wheres.push("d.name LIKE ?"); params.push(`%${search}%`); }
    if (brand) { wheres.push("b.name = ?"); params.push(brand); }
    const where = wheres.length ? `WHERE ${wheres.join(" AND ")}` : "";

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total FROM devices d JOIN brands b ON b.id=d.brand_id ${where}`, params
    ) as [Array<{ total: number }>, unknown];

    const [rows] = await pool.execute(
      `SELECT d.id, d.name, d.gsmarena_url, d.thumbnail_url, b.name as brand,
              ds.os, ds.ram, d.scraped_at,
              (SELECT COUNT(*) FROM device_specs WHERE device_id=d.id) as has_specs
       FROM devices d JOIN brands b ON b.id=d.brand_id
       LEFT JOIN device_specs ds ON ds.device_id=d.id
       ${where} ORDER BY d.scraped_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    ) as [Array<Record<string, unknown>>, unknown];

    return NextResponse.json({ devices: rows, total: countRows[0]?.total || 0, page, limit });
  } catch (err) {
    console.error("admin devices GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
