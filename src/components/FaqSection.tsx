"use client";

import React from "react";
import { HelpCircle } from "lucide-react";

const FAQ_DATA = [
  {
    q: "What's the difference between 5G and 4G?",
    a: "The main difference between 5G and 4G is speed and latency. 5G networks can deliver download speeds up to 100 times faster than 4G, theoretically reaching 10 Gigabits per second. Additionally, 5G offers significantly lower latency, meaning your phone communicates with servers almost instantly. While 4G is perfectly fine for basic web browsing and standard definition video, 5G is essential for seamless 4K video streaming, competitive mobile gaming, and future-proofing your smartphone investment for the next several years.",
  },
  {
    q: "Is iPhone or Android better?",
    a: "Neither iPhone nor Android is objectively better; the best choice depends entirely on your needs. iPhones offer a smoother, more secure ecosystem with guaranteed software updates for 5+ years and superior video recording quality. Android phones, like those from Samsung and Google, offer vastly superior customization, cutting-edge hardware features (like folding screens), and a wider range of price points. If you value simplicity and ecosystem integration, choose iPhone. If you prefer customization and hardware variety, choose Android.",
  },
  {
    q: "How much should I spend on a smartphone in 2026?",
    a: "You should expect to spend between $400 and $600 for a high-quality mid-range smartphone that handles daily tasks perfectly. If you are a mobile gamer, content creator, or power user, flagship phones ranging from $800 to $1,200 are worth the investment for their superior cameras, processors, and build quality. For basic calling, texting, and web browsing, budget smartphones under $300 provide excellent value without unnecessary premium features.",
  },
  {
    q: "What smartphone specs are most important to check?",
    a: "The four most important smartphone specs to check before buying are the processor, RAM, battery capacity, and display type. The processor determines overall speed, while 8GB of RAM is the minimum recommended for smooth multitasking in 2026. Look for a battery capacity of at least 4,500 mAh for true all-day battery life. Finally, prioritize an OLED or AMOLED display over LCD for significantly better color contrast and outdoor visibility.",
  },
  {
    q: "How much RAM does a phone really need?",
    a: "In 2026, 8GB of RAM is the recommended sweet spot for a smooth, lag-free smartphone experience. This allows you to keep multiple apps open in the background, play heavy 3D games, and use split-screen features without the phone constantly reloading apps. While 4GB or 6GB is acceptable for absolute budget devices, 12GB or 16GB is only necessary for hardcore mobile gamers or professionals using their phone as a desktop replacement via Samsung DeX.",
  }
];

export default function FaqSection() {
  return (
    <section className="py-12 bg-secondary/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <HelpCircle className="text-primary" size={24} />
          </div>
          <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {FAQ_DATA.map((faq, idx) => (
            <details
              key={idx}
              className="group glass-card rounded-xl border border-border overflow-hidden [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex items-center justify-between cursor-pointer p-5 bg-card/50 hover:bg-card/80 transition-colors font-medium text-lg mobile-tap-target">
                {faq.q}
                <span className="transition group-open:rotate-180">
                  <svg
                    fill="none"
                    height="24"
                    shapeRendering="geometricPrecision"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    width="24"
                    className="text-muted-foreground"
                  >
                    <path d="M6 9l6 6 6-6"></path>
                  </svg>
                </span>
              </summary>
              <div className="p-5 pt-0 text-muted-foreground leading-relaxed bg-card/50">
                <div className="h-px w-full bg-border/50 mb-5"></div>
                <p>{faq.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
