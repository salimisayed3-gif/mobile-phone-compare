import type { Metadata } from "next";
import pool from "@/lib/db";
import { getSeoMeta, buildMetadata } from "@/lib/seo";
import PhonePageClient from "./_PhonePageClient";
import JsonLd from "@/components/JsonLd";

const BASE = "https://mobilephonecompare.com";

async function getPhoneBasic(slug: string) {
  try {
    const [rows] = await pool.execute(
      `SELECT d.name, d.thumbnail_url, b.name as brand,
              ds.chipset, ds.ram, ds.display_size, ds.battery
       FROM devices d JOIN brands b ON b.id=d.brand_id
       LEFT JOIN device_specs ds ON ds.device_id=d.id
       WHERE d.gsmarena_url LIKE ?
       LIMIT 1`,
      [`%${slug}.php%`]
    ) as [Array<Record<string, unknown>>, unknown];
    return rows[0] || null;
  } catch { return null; }
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const [phone, seoMeta] = await Promise.all([
    getPhoneBasic(slug),
    getSeoMeta(`phone:${slug}`),
  ]);

  if (!phone) return { title: "Phone Not Found | MobilePhoneCompare" };

  const name = phone.name as string;
  const brand = phone.brand as string;
  const specs = [phone.chipset, phone.ram, phone.display_size, phone.battery]
    .filter(Boolean).join(", ");

  const defaultTitle = `${name} Full Specifications & Price | MobilePhoneCompare`;
  const defaultDesc = `${name} full specifications — ${specs}. Compare prices, read reviews, and explore complete ${name} specs on MobilePhoneCompare.`;
  const defaultKeywords = [name, brand, `${name} specs`, `${name} price`, `${name} review`, `${brand} phones`, "smartphone specifications", "mobile phone specs"].join(", ");
  const ogImage = (phone.thumbnail_url as string) || `${BASE}/og-default.jpg`;

  return buildMetadata(seoMeta, {
    title: defaultTitle,
    description: defaultDesc,
    canonical: `${BASE}/phone/${slug}`,
    ogImage,
    keywords: defaultKeywords,
    type: "website",
  });
}

export default async function PhoneDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const phone = await getPhoneBasic(slug);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://mobilephonecompare.com" },
      { "@type": "ListItem", "position": 2, "name": "Phones", "item": "https://mobilephonecompare.com/phone-finder" },
      ...(phone ? [{ "@type": "ListItem", "position": 3, "name": phone.brand as string, "item": `https://mobilephonecompare.com/phone-finder?brand=${encodeURIComponent(phone.brand as string)}` }] : []),
      ...(phone ? [{ "@type": "ListItem", "position": 4, "name": phone.name as string, "item": `https://mobilephonecompare.com/phone/${slug}` }] : []),
    ]
  };

  const productSchema = phone ? {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": phone.name as string,
    "brand": { "@type": "Brand", "name": phone.brand as string },
    "image": phone.thumbnail_url as string || "",
    "url": `https://mobilephonecompare.com/phone/${slug}`,
    "description": [
      phone.chipset && `Chipset: ${phone.chipset}`,
      phone.ram && `RAM: ${phone.ram}`,
      phone.display_size && `Display: ${phone.display_size}`,
      phone.battery && `Battery: ${phone.battery}`,
    ].filter(Boolean).join(" | ") || `${phone.brand} ${phone.name} full specifications and price on MobilePhoneCompare.`,
    "category": "Mobile Phone",
  } : null;

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      {productSchema && <JsonLd data={productSchema} />}
      <PhonePageClient slug={slug} />
    </>
  );
}
