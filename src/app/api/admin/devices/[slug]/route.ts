import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { slug } = await params;
  try {
    const b = await req.json();
    const url = `https://www.gsmarena.com/${slug}.php`;
    if (b.summary !== undefined || b.thumbnail_url !== undefined) {
      await pool.execute(
        "UPDATE devices SET summary=COALESCE(?,summary), thumbnail_url=COALESCE(?,thumbnail_url) WHERE gsmarena_url=?",
        [b.summary ?? null, b.thumbnail_url ?? null, url]
      );
    }
    if (b.os !== undefined || b.chipset !== undefined || b.ram !== undefined) {
      const [rows] = await pool.execute(
        "SELECT ds.id FROM device_specs ds JOIN devices d ON d.id=ds.device_id WHERE d.gsmarena_url=?", [url]
      ) as [Array<{ id: number }>, unknown];
      if (rows.length) {
        await pool.execute(
          `UPDATE device_specs SET os=COALESCE(?,os), chipset=COALESCE(?,chipset), ram=COALESCE(?,ram)
           WHERE id=?`,
          [b.os ?? null, b.chipset ?? null, b.ram ?? null, rows[0].id]
        );
      }
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin devices PATCH error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
