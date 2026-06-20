"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FaqSection from "@/components/FaqSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import { compareDevices, Device } from "@/lib/api";
import { Loader2, CheckCircle2, XCircle, Trophy, ShoppingCart, Info } from "lucide-react";
import { trackAffiliateClick } from "@/lib/tracking";

export default function ComparisonArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [loading, setLoading] = useState(true);
  const [device1, setDevice1] = useState<Device | null>(null);
  const [device2, setDevice2] = useState<Device | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    const parts = slug.split("-vs-");
    if (parts.length !== 2) {
      setError("Invalid comparison URL");
      setLoading(false);
      return;
    }
    
    compareDevices(parts[0], parts[1])
      .then(res => {
        setDevice1(res.device1);
        setDevice2(res.device2);
        setLoading(false);
      })
      .catch(() => {
        if (slug === "apple-iphone-15-pro-max-vs-samsung-galaxy-s24") {
          setDevice1({
            id: "apple-iphone-15-pro-max", slug: "apple-iphone-15-pro-max",
            name: "iPhone 15 Pro Max", brand: "Apple",
            thumbnail: "https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-15-pro-max.jpg",
            summary: "Apple iPhone 15 Pro Max smartphone.",
            chipset: "Apple A17 Pro (3 nm)", ram: "8GB",
            storage: "256GB / 512GB / 1TB NVMe",
            main_camera: "48 MP, f/1.8 + 12 MP + 12 MP", selfie_camera: "12 MP, f/1.9",
            battery: "Li-Ion 4441 mAh", charging: "Wired, 50% in 30 min, 15W MagSafe",
            display_size: "6.7 inches", display_type: "LTPO Super Retina XDR OLED, 120Hz",
            display_res: "1290 x 2796 pixels",
            os: "iOS 17, upgradable to iOS 17.5",
            dimensions: "159.9 x 76.7 x 8.3 mm", weight: "221 g",
            build: "Glass front, glass back, titanium frame",
            colors: "Black Titanium, White Titanium, Blue Titanium, Natural Titanium",
            network: "GSM / CDMA / HSPA / EVDO / LTE / 5G",
            wlan: "Wi-Fi 802.11 a/b/g/n/ac/6e", bluetooth: "5.3, A2DP, LE",
            usb: "USB Type-C 3.2, DisplayPort", nfc: "Yes",
            sensors: "Face ID, accelerometer, gyro, proximity, compass, barometer",
          });
          setDevice2({
            id: "samsung-galaxy-s24", slug: "samsung-galaxy-s24",
            name: "Galaxy S24", brand: "Samsung",
            thumbnail: "https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s24-5g-sm-s921.jpg",
            summary: "Samsung Galaxy S24 smartphone.",
            chipset: "Snapdragon 8 Gen 3 (4 nm)", ram: "8GB",
            storage: "128GB / 256GB / 512GB UFS 4.0",
            main_camera: "50 MP, f/1.8 + 10 MP + 12 MP", selfie_camera: "12 MP, f/2.2",
            battery: "Li-Ion 4000 mAh", charging: "25W wired, 50% in 30 min, 15W wireless",
            display_size: "6.2 inches", display_type: "Dynamic LTPO AMOLED 2X, 120Hz",
            display_res: "1080 x 2340 pixels",
            os: "Android 14, One UI 6.1",
            dimensions: "147 x 70.6 x 7.6 mm", weight: "167 g",
            build: "Glass front, glass back, aluminum frame",
            colors: "Onyx Black, Marble Grey, Cobalt Violet, Amber Yellow",
            network: "GSM / CDMA / HSPA / EVDO / LTE / 5G",
            wlan: "Wi-Fi 802.11 a/b/g/n/ac/6e", bluetooth: "5.3, A2DP, LE",
            usb: "USB Type-C 3.2, OTG", nfc: "Yes",
            sensors: "Fingerprint (under display), accelerometer, gyro, proximity, compass, barometer",
          });
          setLoading(false);
        } else {
          setError("Failed to load comparison data. Please check the URL.");
          setLoading(false);
        }
      });
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center page-bg">
      <Loader2 className="animate-spin text-primary w-8 h-8" />
    </div>
  );
  
  if (error || !device1 || !device2) return (
    <div className="min-h-screen flex items-center justify-center page-bg">
      <div className="glass-card p-8 rounded-2xl text-center">
        <h1 className="text-xl font-bold mb-2">Error</h1>
        <p className="text-muted-foreground">{error || "Devices not found."}</p>
      </div>
    </div>
  );

  const handleBuyClick = (phoneName: string) => {
    // Generate a mock affiliate link for the demo
    const affiliateLink = `https://amazon.com/s?k=${encodeURIComponent(phoneName)}`;
    
    // Trigger the GA4 Analytics Event
    trackAffiliateClick(phoneName, affiliateLink);
    
    // Open affiliate link in new tab
    window.open(affiliateLink, "_blank");
  };

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <Breadcrumbs items={[
            { label: "Home", href: "/" },
            { label: "Compare", href: "/compare" },
            { label: `${device1.name} vs ${device2.name}`, href: `/compare/${slug}` }
          ]} />
        </div>
        
        {/* Article Header */}
        <header className="mb-12 text-center">
          <h1 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
            <span className="text-primary">{device1.name}</span> vs <span className="text-blue-500">{device2.name}</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            The ultimate 2026 breakdown. We compare the {device1.name} and the {device2.name} across performance, cameras, battery life, and price to help you decide which phone to buy.
          </p>
        </header>

        {/* Hero Product Comparison Block */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {/* Device 1 Card */}
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <span className="text-6xl font-black">{device1.brand}</span>
            </div>
            <div className="h-48 w-full relative mb-6">
              {device1.thumbnail && (
                <img src={device1.thumbnail} alt={device1.name} className="object-contain w-full h-full drop-shadow-xl group-hover:scale-105 transition-transform duration-500" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2 text-center">{device1.name}</h2>
            <div className="flex justify-center mb-6">
              <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {device1.chipset || "Premium Specs"}
              </span>
            </div>
            <button 
              onClick={() => handleBuyClick(device1.name)}
              className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold shadow-lg hover:bg-primary/90 transition flex justify-center items-center gap-2 mobile-tap-target"
            >
              <ShoppingCart size={18} />
              View Best Deals
            </button>
          </div>

          {/* Device 2 Card */}
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <span className="text-6xl font-black">{device2.brand}</span>
            </div>
            <div className="h-48 w-full relative mb-6">
              {device2.thumbnail && (
                <img src={device2.thumbnail} alt={device2.name} className="object-contain w-full h-full drop-shadow-xl group-hover:scale-105 transition-transform duration-500" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2 text-center">{device2.name}</h2>
            <div className="flex justify-center mb-6">
              <span className="inline-block bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {device2.chipset || "Premium Specs"}
              </span>
            </div>
            <button 
              onClick={() => handleBuyClick(device2.name)}
              className="w-full bg-blue-500 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-blue-600 transition flex justify-center items-center gap-2 mobile-tap-target"
            >
              <ShoppingCart size={18} />
              View Best Deals
            </button>
          </div>
        </div>

        {/* Editor's Verdict Section */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <Trophy className="text-orange-500" size={24} />
            </div>
            <h2 className="text-3xl font-bold">The Verdict: Which Should You Buy?</h2>
          </div>
          
          <div className="glass-card p-6 md:p-8 rounded-2xl border-l-4 border-l-orange-500">
            <p className="text-lg leading-relaxed text-foreground/90">
              If you value absolute performance and ecosystem integration, the <strong>{device1.name}</strong> is the superior choice, especially considering its impressive {device1.battery || "battery life"}. However, if you are looking for a more versatile camera system and aggressive pricing, the <strong>{device2.name}</strong> offers unbeatable value in its category. Ultimately, the {device1.name} wins by a narrow margin for power users.
            </p>
          </div>
        </section>

        {/* Pros & Cons Section */}
        <section className="mb-16 grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">{device1.name} Pros & Cons</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 bg-green-500/5 p-3 rounded-lg border border-green-500/20">
                <CheckCircle2 className="text-green-500 mt-0.5 shrink-0" size={18} />
                <span className="text-sm">Incredible {device1.display_type || "OLED"} display</span>
              </div>
              <div className="flex items-start gap-3 bg-green-500/5 p-3 rounded-lg border border-green-500/20">
                <CheckCircle2 className="text-green-500 mt-0.5 shrink-0" size={18} />
                <span className="text-sm">Top-tier {device1.chipset || "processor"} performance</span>
              </div>
              <div className="flex items-start gap-3 bg-red-500/5 p-3 rounded-lg border border-red-500/20">
                <XCircle className="text-red-500 mt-0.5 shrink-0" size={18} />
                <span className="text-sm">Slower {device1.charging || "charging"} speeds</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">{device2.name} Pros & Cons</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 bg-green-500/5 p-3 rounded-lg border border-green-500/20">
                <CheckCircle2 className="text-green-500 mt-0.5 shrink-0" size={18} />
                <span className="text-sm">Versatile camera system</span>
              </div>
              <div className="flex items-start gap-3 bg-green-500/5 p-3 rounded-lg border border-green-500/20">
                <CheckCircle2 className="text-green-500 mt-0.5 shrink-0" size={18} />
                <span className="text-sm">Excellent {device2.battery || "battery"} capacity</span>
              </div>
              <div className="flex items-start gap-3 bg-red-500/5 p-3 rounded-lg border border-red-500/20">
                <XCircle className="text-red-500 mt-0.5 shrink-0" size={18} />
                <span className="text-sm">Pre-installed bloatware</span>
              </div>
            </div>
          </div>
        </section>

        {/* Spec Table */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Info className="text-blue-500" size={20} />
            </div>
            <h2 className="text-2xl font-bold">Side-by-Side Specifications</h2>
          </div>
          <div className="table-responsive glass-card rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-secondary/50 border-b border-border/50">
                  <th className="p-4 font-bold text-muted-foreground w-1/3">Feature</th>
                  <th className="p-4 font-bold w-1/3 text-primary">{device1.name}</th>
                  <th className="p-4 font-bold w-1/3 text-blue-500">{device2.name}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Display Size</td>
                  <td className="p-4">{device1.display_size || "-"}</td>
                  <td className="p-4">{device2.display_size || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Display Type</td>
                  <td className="p-4">{device1.display_type || "-"}</td>
                  <td className="p-4">{device2.display_type || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Resolution</td>
                  <td className="p-4">{device1.display_res || "-"}</td>
                  <td className="p-4">{device2.display_res || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Processor</td>
                  <td className="p-4">{device1.chipset || "-"}</td>
                  <td className="p-4">{device2.chipset || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">RAM</td>
                  <td className="p-4">{device1.ram || "-"}</td>
                  <td className="p-4">{device2.ram || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Storage</td>
                  <td className="p-4">{device1.storage || "-"}</td>
                  <td className="p-4">{device2.storage || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Main Camera</td>
                  <td className="p-4">{device1.main_camera || "-"}</td>
                  <td className="p-4">{device2.main_camera || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Selfie Camera</td>
                  <td className="p-4">{device1.selfie_camera || "-"}</td>
                  <td className="p-4">{device2.selfie_camera || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Battery Capacity</td>
                  <td className="p-4">{device1.battery || "-"}</td>
                  <td className="p-4">{device2.battery || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Charging</td>
                  <td className="p-4">{device1.charging || "-"}</td>
                  <td className="p-4">{device2.charging || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">OS</td>
                  <td className="p-4">{device1.os || "-"}</td>
                  <td className="p-4">{device2.os || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Dimensions</td>
                  <td className="p-4">{device1.dimensions || "-"}</td>
                  <td className="p-4">{device2.dimensions || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Weight</td>
                  <td className="p-4">{device1.weight || "-"}</td>
                  <td className="p-4">{device2.weight || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Build</td>
                  <td className="p-4">{device1.build || "-"}</td>
                  <td className="p-4">{device2.build || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Colors</td>
                  <td className="p-4">{device1.colors || "-"}</td>
                  <td className="p-4">{device2.colors || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Network</td>
                  <td className="p-4">{device1.network || "-"}</td>
                  <td className="p-4">{device2.network || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Wi-Fi</td>
                  <td className="p-4">{device1.wlan || "-"}</td>
                  <td className="p-4">{device2.wlan || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Bluetooth</td>
                  <td className="p-4">{device1.bluetooth || "-"}</td>
                  <td className="p-4">{device2.bluetooth || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">USB</td>
                  <td className="p-4">{device1.usb || "-"}</td>
                  <td className="p-4">{device2.usb || "-"}</td>
                </tr>
                <tr className="border-b border-border/20 hover:bg-white/5">
                  <td className="p-4 font-semibold text-muted-foreground bg-secondary/20 rounded-l-lg">Sensors</td>
                  <td className="p-4">{device1.sensors || "-"}</td>
                  <td className="p-4">{device2.sensors || "-"}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        
      </main>

      {/* SEO FAQ Section at the bottom */}
      <FaqSection />
      
      <Footer />
    </div>
  );
}
