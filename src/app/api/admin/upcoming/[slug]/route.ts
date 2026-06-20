import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    const [rows] = await pool.execute("SELECT * FROM upcoming_phones WHERE slug=? LIMIT 1", [slug]) as [Array<Record<string, unknown>>, unknown];
    if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ phone: rows[0] });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    const b = await req.json();
    await pool.execute(
      `UPDATE upcoming_phones SET name=?,brand=?,brand_color=?,expected_price=?,launch_quarter=?,
       launch_date=?,status=?,chipset=?,ram=?,camera=?,battery=?,display=?,hype=?,followers=?,description=?
       WHERE slug=?`,
      [b.name,b.brand||null,b.brand_color||null,b.expected_price||null,b.launch_quarter||null,
       b.launch_date||null,b.status||"Rumored",b.chipset||null,b.ram||null,b.camera||null,
       b.battery||null,b.display||null,Number(b.hype)||0,b.followers||null,b.description||null,slug]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    await pool.execute("DELETE FROM upcoming_phones WHERE slug=?", [slug]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
