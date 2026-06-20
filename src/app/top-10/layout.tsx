import type { Metadata } from "next";
import { getSeoMeta, buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getSeoMeta("top-10");
  return buildMetadata(meta, {
    title: "Top 10 Best Smartphones Right Now | MobilePhoneCompare",
    description: "Discover the top 10 best smartphones available right now. Curated rankings based on specs, value, and performance across flagship, mid-range, and budget categories.",
    canonical: "https://mobilephonecompare.com/top-10",
    keywords: "top 10 phones, best smartphones, top rated phones, best phones 2026, flagship phones, best android phones, best value phones",
    type: "website",
  });
}

export default function Top10Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
