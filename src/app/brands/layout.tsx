import type { Metadata } from "next";
import { getSeoMeta, buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getSeoMeta("brands");
  return buildMetadata(meta, {
    title: "All Smartphone Brands | MobilePhoneCompare",
    description: "Browse all smartphone manufacturers — Samsung, Apple, Xiaomi, Google, OnePlus, Sony, and more. Explore full specs for every phone by brand.",
    canonical: "https://mobilephonecompare.com/brands",
    keywords: "smartphone brands, phone manufacturers, Samsung phones, Apple phones, Xiaomi phones, Google Pixel, OnePlus, mobile brands list",
    type: "website",
  });
}

export default function BrandsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
