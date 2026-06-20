import type { Metadata } from "next";
import { getSeoMeta, buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getSeoMeta("upcoming");
  return buildMetadata(meta, {
    title: "Upcoming Phones 2026 — Leaks, Specs & Release Dates | MobilePhoneCompare",
    description: "Stay ahead with the latest upcoming smartphones. Rumoured specs, confirmed leaks, expected prices and release dates for phones launching in 2026.",
    canonical: "https://mobilephonecompare.com/upcoming",
    keywords: "upcoming phones 2026, new phones 2026, leaked phones, phone release dates, rumored smartphones, future phones, phones coming soon",
    type: "website",
  });
}

export default function UpcomingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
