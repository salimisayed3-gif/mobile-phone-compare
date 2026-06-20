import type { Metadata } from "next";
import { getSeoMeta, buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getSeoMeta("news");
  return buildMetadata(meta, {
    title: "News & Reviews | MobilePhoneCompare",
    description: "Latest smartphone news, in-depth reviews, comparisons, and deep dives. Stay up to date with the mobile world.",
    canonical: "https://mobilephonecompare.com/news",
    keywords: "smartphone news, phone reviews, mobile reviews, tech news, phone comparisons, deep dive reviews",
    type: "website",
  });
}

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
