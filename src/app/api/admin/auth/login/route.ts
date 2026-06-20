import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import pool from "@/lib/db";
import { signAdminToken } from "@/lib/admin-auth";
import crypto from "crypto";

function checkPassword(password: string, stored: string) {
  try {
    const [salt, h] = stored.split("$");
    const attempt = crypto.pbkdf2Sync(password, salt, 100_000, 32, "sha256").toString("hex");
    return crypto.timingSafeEqual(Buffer.from(h, "hex"), Buffer.from(attempt, "hex"));
  } catch { return false; }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password)
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });

  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, password_hash, is_admin FROM users WHERE email=?",
      [email]
    ) as [Array<{ id: number; name: string; email: string; password_hash: string; is_admin: number }>, unknown];

    const user = rows[0];
    if (!user || !user.is_admin)
      return NextResponse.json({ error: "Access denied" }, { status: 403 });

    if (!checkPassword(password, user.password_hash))
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

    const token = await signAdminToken({ sub: String(user.id), name: user.name, email: user.email });
    const cookieStore = await cookies();
    cookieStore.set("ps_admin_token", token, {
      httpOnly: true, secure: false,
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return NextResponse.json({ ok: true, name: user.name, email: user.email });
  } catch (err) {
    console.error("admin login error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
