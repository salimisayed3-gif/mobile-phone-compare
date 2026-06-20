import "./polyfill";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../index.css";
import Providers from "@/components/Providers";
import { getSeoMeta, buildMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const meta = await getSeoMeta("home");
  const base = buildMetadata(meta, {
    title: "Compare Mobile Phones & Find the Best Deals | MobilePhoneCompare",
    description: "Compare mobile phones instantly. View side-by-side specs, read real user reviews, and find the best smartphone for your budget today. Start comparing now!",
    canonical: "https://mobilephonecompare.com",
    keywords: "mobile phone comparison, mobile phone specs, compare smartphones, phone specifications, best phones 2026, smartphone database, phone finder",
    type: "website",
  });
  return {
    ...base,
    title: {
      default: (base.title as string) || "MobilePhoneCompare — Mobile Phone Specifications Database",
      template: "%s | MobilePhoneCompare",
    },
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  };
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "MobilePhoneCompare",
  "url": "https://mobilephonecompare.com",
  "description": "The ultimate mobile phone specifications database. Compare phones, explore brands, and find your perfect device.",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://mobilephonecompare.com/phone-finder?search={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "MobilePhoneCompare",
  "url": "https://mobilephonecompare.com",
  "logo": {
    "@type": "ImageObject",
    "url": "https://mobilephonecompare.com/favicon.svg"
  },
  "sameAs": []
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <JsonLd data={[websiteSchema, organizationSchema]} />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
