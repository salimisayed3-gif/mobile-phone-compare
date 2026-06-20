import type { Metadata } from "next";
import { getSeoMeta, buildMetadata } from "@/lib/seo";

const BASE = "https://mobilephonecompare.com";

function slugToName(slug: string): string {
  // "nokia_1_plus-9538" → "Nokia 1 Plus", "apple_iphone_15_pro_max-12496" → "Apple Iphone 15 Pro Max"
  return slug
    .replace(/-\d+$/, "")           // remove trailing numeric ID
    .replace(/_/g, " ")             // underscores to spaces
    .replace(/\b\w/g, c => c.toUpperCase()); // title case
}

export async function generateMetadata(
  { searchParams }: { searchParams: Promise<Record<string, string> | undefined> }
): Promise<Metadata> {
  const sp = (await searchParams) ?? {};
  const slug1 = sp?.slug1 || "";
  const slug2 = sp?.slug2 || "";
  const meta = await getSeoMeta("compare");

  if (slug1 && slug2) {
    const name1 = slugToName(slug1);
    const name2 = slugToName(slug2);
    
    // Check if it's the iPhone vs Galaxy specific comparison
    const isIphoneVsGalaxy = (name1.toLowerCase().includes("iphone") && name2.toLowerCase().includes("galaxy")) ||
                             (name2.toLowerCase().includes("iphone") && name1.toLowerCase().includes("galaxy"));

    if (isIphoneVsGalaxy) {
      return buildMetadata(meta, {
        title: "iPhone vs Samsung Galaxy Comparison 2026: Which is Better?",
        description: `Ultimate ${name1} vs ${name2} comparison! We break down camera quality, battery life, performance, and price. Read our definitive guide before you buy.`,
        canonical: `${BASE}/compare?slug1=${encodeURIComponent(slug1)}&slug2=${encodeURIComponent(slug2)}`,
        keywords: "iPhone vs Samsung Galaxy comparison, iphone vs galaxy, apple vs samsung",
        type: "website",
      });
    }

    return buildMetadata(meta, {
      title: `${name1} vs ${name2} Comparison 2026: Which is Better?`,
      description: `Ultimate ${name1} vs ${name2} comparison! We break down camera quality, battery life, performance, and price. Read our definitive guide before you buy.`,
      canonical: `${BASE}/compare?slug1=${encodeURIComponent(slug1)}&slug2=${encodeURIComponent(slug2)}`,
      keywords: `${name1} vs ${name2}, ${name1} ${name2} comparison, which is better ${name1} ${name2}, phone comparison`,
      type: "website",
    });
  }

  return buildMetadata(meta, {
    title: "Compare Smartphones Side by Side | MobilePhoneCompare",
    description: "Compare any two smartphones side by side. View detailed spec comparisons including display, chipset, camera, battery, RAM and more to make the right choice.",
    canonical: `${BASE}/compare`,
    keywords: "compare smartphones, phone comparison, side by side comparison, phone vs phone, specs comparison, which phone to buy",
    type: "website",
  });
}

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
