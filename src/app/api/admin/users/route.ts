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
    const where = search ? "WHERE name LIKE ? OR email LIKE ?" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    const [rows] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.is_admin, u.created_at,
              COUNT(w.device_slug) as wishlist_count
       FROM users u LEFT JOIN user_wishlist w ON w.user_id=u.id
       ${where} GROUP BY u.id ORDER BY u.created_at DESC`,
      params
    ) as [Array<Record<string, unknown>>, unknown];
    return NextResponse.json({ users: rows });
  } catch (err) {
    console.error("admin users GET error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
