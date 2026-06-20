import type { Metadata } from "next";
import { getSeoMeta, buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getSeoMeta("phone-finder");
  return buildMetadata(meta, {
    title: "Phone Finder — Search & Filter All Smartphones | MobilePhoneCompare",
    description: "Search and filter thousands of smartphones by brand, RAM, battery, camera, OS, price and more. Find your perfect phone with our advanced phone finder.",
    canonical: "https://mobilephonecompare.com/phone-finder",
    keywords: "phone finder, smartphone search, filter phones, find smartphone, phone comparison, best phones, mobile phone database, search phones by specs",
    type: "website",
  });
}

export default function PhoneFinderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
