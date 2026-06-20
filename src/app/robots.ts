import type { MetadataRoute } from "next";
import pool from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  try {
    const [rows] = await pool.execute(
      "SELECT value FROM site_settings WHERE key_name='robots_txt'"
    ) as [Array<{ value: string }>, unknown];

    if (rows[0]?.value) {
      const lines = rows[0].value.split("\n").map((l: string) => l.trim()).filter(Boolean);
      const rules: MetadataRoute.Robots["rules"] = [];
      let current: { userAgent: string; allow: string[]; disallow: string[] } | null = null;
      for (const line of lines) {
        if (line.startsWith("User-agent:")) {
          if (current) rules.push(current);
          current = { userAgent: line.replace("User-agent:", "").trim(), allow: [], disallow: [] };
        } else if (line.startsWith("Allow:") && current) {
          current.allow.push(line.replace("Allow:", "").trim());
        } else if (line.startsWith("Disallow:") && current) {
          current.disallow.push(line.replace("Disallow:", "").trim());
        }
      }
      if (current) rules.push(current);
      return { rules: rules.length ? rules : [{ userAgent: "*", allow: "/" }], sitemap: "https://mobilephonecompare.com/sitemap.xml" };
    }
  } catch { /* fall through to default */ }

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/admin/"] },
    ],
    sitemap: "https://mobilephonecompare.com/sitemap.xml",
  };
}
