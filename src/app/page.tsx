"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Search } from "lucide-react";
import Link from "next/link";
import BrandsSection from "@/components/BrandsSection";
import HeroFinder from "@/components/HeroFinder";
import PhonesSection from "@/components/PhonesSection";
import NewsSection from "@/components/NewsSection";
import TopPhonesSection from "@/components/TopPhonesSection";
import FaqSection from "@/components/FaqSection";
import JsonLd from "@/components/JsonLd";
import { getDevices } from "@/lib/api";

const BRAND_COLORS: Record<string, string> = {
  Samsung: "#1428A0", Apple: "#555555", Xiaomi: "#FF6900", OnePlus: "#F5010C",
  Google: "#4285F4", Motorola: "#5C8EE6", Vivo: "#415FFF", OPPO: "#1D4289",
  Realme: "#FFD600", Sony: "#aaaaaa", Nokia: "#124191", Huawei: "#CF0A2C",
};

function toBgColor(brand: string) {
  const c = BRAND_COLORS[brand] || "#ff6e14";
  return c + "18";
}

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What's the difference between 5G and 4G?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The main difference between 5G and 4G is speed and latency. 5G networks can deliver download speeds up to 100 times faster than 4G, theoretically reaching 10 Gigabits per second. Additionally, 5G offers significantly lower latency, meaning your phone communicates with servers almost instantly. While 4G is perfectly fine for basic web browsing and standard definition video, 5G is essential for seamless 4K video streaming, competitive mobile gaming, and future-proofing your smartphone investment for the next several years."
      }
    },
    {
      "@type": "Question",
      "name": "Is iPhone or Android better?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Neither iPhone nor Android is objectively better; the best choice depends entirely on your needs. iPhones offer a smoother, more secure ecosystem with guaranteed software updates for 5+ years and superior video recording quality. Android phones, like those from Samsung and Google, offer vastly superior customization, cutting-edge hardware features (like folding screens), and a wider range of price points. If you value simplicity and ecosystem integration, choose iPhone. If you prefer customization and hardware variety, choose Android."
      }
    },
    {
      "@type": "Question",
      "name": "How much should I spend on a smartphone in 2026?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You should expect to spend between $400 and $600 for a high-quality mid-range smartphone that handles daily tasks perfectly. If you are a mobile gamer, content creator, or power user, flagship phones ranging from $800 to $1,200 are worth the investment for their superior cameras, processors, and build quality. For basic calling, texting, and web browsing, budget smartphones under $300 provide excellent value without unnecessary premium features."
      }
    },
    {
      "@type": "Question",
      "name": "What smartphone specs are most important to check?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The four most important smartphone specs to check before buying are the processor, RAM, battery capacity, and display type. The processor determines overall speed, while 8GB of RAM is the minimum recommended for smooth multitasking in 2026. Look for a battery capacity of at least 4,500 mAh for true all-day battery life. Finally, prioritize an OLED or AMOLED display over LCD for significantly better color contrast and outdoor visibility."
      }
    },
    {
      "@type": "Question",
      "name": "How much RAM does a phone really need?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "In 2026, 8GB of RAM is the recommended sweet spot for a smooth, lag-free smartphone experience. This allows you to keep multiple apps open in the background, play heavy 3D games, and use split-screen features without the phone constantly reloading apps. While 4GB or 6GB is acceptable for absolute budget devices, 12GB or 16GB is only necessary for hardcore mobile gamers or professionals using their phone as a desktop replacement via Samsung DeX."
      }
    }
  ]
};

type PhoneItem = { name: string; slug: string; bgColor: string; accentColor: string; image?: string };

export default function HomePage() {
  const [latestPhones, setLatestPhones] = useState<PhoneItem[]>([]);
  const [popularPhones, setPopularPhones] = useState<PhoneItem[]>([]);

  useEffect(() => {
    getDevices({ sort: "newest", limit: 12 }).then(res => {
      setLatestPhones(res.devices.map(d => ({
        name: d.name,
        slug: d.slug,
        bgColor: toBgColor(d.brand),
        accentColor: BRAND_COLORS[d.brand] || "#ff6e14",
        image: d.thumbnail || undefined,
      })));
    }).catch(() => {});

    getDevices({ sort: "fans", limit: 12 }).then(res => {
      setPopularPhones(res.devices.map(d => ({
        name: d.name,
        slug: d.slug,
        bgColor: toBgColor(d.brand),
        accentColor: BRAND_COLORS[d.brand] || "#ff6e14",
        image: d.thumbnail || undefined,
      })));
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen page-bg">
      <JsonLd data={faqSchema} />
      <Navbar />
      <main>
        <HeroFinder />
        <BrandsSection />
        <PhonesSection title="Latest Mobiles" phones={latestPhones} viewAllHref="/phone-finder?sort=newest" />
        <PhonesSection title="Most Popular Mobiles" phones={popularPhones} viewAllHref="/phone-finder?sort=fans" />
        <NewsSection />
        <TopPhonesSection />

        {/* Phone Finder banner */}
        <section className="px-4 py-3">
          <div className="glass-card rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 top-0 bottom-0 w-32 rounded-full bg-blue-500/5 blur-2xl pointer-events-none" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                <Search size={22} className="text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-1">Complete Phone Finder</h2>
                <p className="text-muted-foreground text-sm">Filter by brand, price, specs, and more to find the perfect phone for you.</p>
              </div>
            </div>
            <Link href="/phone-finder" className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors whitespace-nowrap shadow-lg shrink-0">
              Launch Phone Finder
            </Link>
          </div>
        </section>

        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
