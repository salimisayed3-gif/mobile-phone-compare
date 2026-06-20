import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "mobilephonecompare-secret-2026-change-in-prod"
);

export interface AdminJWTPayload {
  sub: string;
  name: string;
  email: string;
  is_admin: true;
}

export async function signAdminToken(payload: Omit<AdminJWTPayload, "is_admin">): Promise<string> {
  return new SignJWT({ ...payload, is_admin: true } as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(SECRET);
}

export async function verifyAdminToken(token: string): Promise<AdminJWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const p = payload as Record<string, unknown>;
    if (!p.is_admin) return null;
    return { sub: p.sub as string, name: p.name as string, email: p.email as string, is_admin: true };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminJWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ps_admin_token")?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
