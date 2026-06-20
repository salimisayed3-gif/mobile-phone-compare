"use client";

import { useState, useEffect } from "react";
import { Eye, Search, Newspaper, Smartphone, BarChart2, Loader2 } from "lucide-react";

interface AnalyticsData {
  stats: { totalViews: number; totalSearches: number };
  topArticles: Array<{ slug: string; title: string; category: string; views: number }>;
  topSearches: Array<{ query: string; count: number }>;
  topDevices: Array<{ name: string; brand: string; fans: string; rating: string }>;
  viewsByCategory: Array<{ category: string; total_views: number; count: number }>;
  devicesByBrand: Array<{ name: string; count: number }>;
}

const CAT_COLORS: Record<string, string> = {
  news: "bg-blue-500", review: "bg-green-500",
  "deep-dive": "bg-purple-500", comparison: "bg-red-500",
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 size={36} className="animate-spin text-primary" /></div>;
  if (!data) return <div className="text-center text-muted-foreground py-20">Failed to load analytics.</div>;

  const maxViews = Math.max(...(data.topArticles.map(a => a.views)), 1);
  const maxSearch = Math.max(...(data.topSearches.map(s => s.count)), 1);
  const maxBrand = Math.max(...(data.devicesByBrand.map(b => b.count)), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Traffic data and content performance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Eye, label: "Total Article Views", value: data.stats.totalViews, color: "#E53E3E" },
          { icon: Search, label: "Total Searches", value: data.stats.totalSearches, color: "#3182CE" },
          { icon: Newspaper, label: "Articles Tracked", value: data.viewsByCategory.reduce((a, c) => a + c.count, 0), color: "#38A169" },
          { icon: BarChart2, label: "Search Queries", value: data.topSearches.length, color: "#805AD5" },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-2xl p-5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: s.color + "20" }}>
              <s.icon size={18} style={{ color: s.color }} />
            </div>
            <p className="text-xl font-black">{Number(s.value).toLocaleString()}</p>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top articles */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2"><Newspaper size={14} className="text-primary" /> Top Articles by Views</h2>
          {data.topArticles.length === 0 ? <p className="text-xs text-muted-foreground text-center py-6">No data yet</p> : (
            <div className="space-y-3">
              {data.topArticles.map((a, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-black text-muted-foreground w-5 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold line-clamp-1">{a.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${(a.views / maxViews) * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{a.views} views</span>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold text-white px-1.5 py-0.5 rounded-full shrink-0 ${CAT_COLORS[a.category] || "bg-gray-600"}`}>{a.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top searches */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2"><Search size={14} className="text-primary" /> Top Search Queries</h2>
          {data.topSearches.length === 0 ? <p className="text-xs text-muted-foreground text-center py-6">No searches logged yet</p> : (
            <div className="space-y-2.5">
              {data.topSearches.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-black text-muted-foreground w-5 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-medium truncate">{s.query}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">{s.count}x</span>
                    </div>
                    <div className="bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-500" style={{ width: `${(s.count / maxSearch) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Views by category */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2"><BarChart2 size={14} className="text-primary" /> Views by Category</h2>
          {data.viewsByCategory.length === 0 ? <p className="text-xs text-muted-foreground text-center py-6">No data</p> : (
            <div className="space-y-3">
              {data.viewsByCategory.map((c, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${CAT_COLORS[c.category] || "bg-gray-500"}`} />
                  <span className="text-xs font-medium w-24 shrink-0 capitalize">{c.category}</span>
                  <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className={`h-full rounded-full ${CAT_COLORS[c.category] || "bg-gray-500"}`}
                      style={{ width: `${(Number(c.total_views) / Math.max(...data.viewsByCategory.map(x => Number(x.total_views)), 1)) * 100}%` }} />
                  </div>
                  <span className="text-xs font-bold w-14 text-right">{Number(c.total_views).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top devices */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2"><Smartphone size={14} className="text-primary" /> Most Popular Devices</h2>
          {data.topDevices.length === 0 ? <p className="text-xs text-muted-foreground text-center py-6">No data</p> : (
            <div className="space-y-2.5">
              {data.topDevices.map((d, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs font-black text-muted-foreground w-5 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold line-clamp-1">{d.name}</p>
                    <p className="text-[10px] text-muted-foreground">{d.brand} · {d.fans} fans</p>
                  </div>
                  {d.rating && <span className="text-[10px] font-bold text-amber-400 shrink-0">{d.rating}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Devices by brand */}
      <div className="glass-card rounded-2xl p-5">
        <h2 className="font-bold text-sm mb-4">Devices by Brand</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.devicesByBrand.map((b, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xs font-semibold w-28 shrink-0 text-muted-foreground truncate">{b.name}</span>
              <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(b.count / maxBrand) * 100}%` }} />
              </div>
              <span className="text-xs font-bold w-10 text-right">{b.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
