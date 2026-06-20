import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const b = await req.json();
    if (b.is_admin !== undefined) {
      if (String(id) === session.sub && !b.is_admin)
        return NextResponse.json({ error: "Cannot demote yourself" }, { status: 400 });
      await pool.execute("UPDATE users SET is_admin=? WHERE id=?", [b.is_admin ? 1 : 0, id]);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin users PATCH error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (String(id) === session.sub)
    return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
  try {
    await pool.execute("DELETE FROM user_wishlist WHERE user_id=?", [id]);
    await pool.execute("DELETE FROM users WHERE id=?", [id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin users DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
