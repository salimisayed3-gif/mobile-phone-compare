"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Smartphone, Newspaper, Users, Eye, Tag,
  TrendingUp, Clock, ChevronRight, Loader2
} from "lucide-react";

interface DashboardData {
  stats: { devices: number; brands: number; articles: number; users: number; views: number };
  recentArticles: Array<{ id: number; slug: string; title: string; category: string; views: number; published_at: string }>;
  recentUsers: Array<{ id: number; name: string; email: string; created_at: string }>;
  brandCounts: Array<{ name: string; count: number }>;
  catCounts: Array<{ category: string; count: number }>;
}

function StatCard({ icon: Icon, label, value, color, href }: { icon: React.ElementType; label: string; value: number; color: string; href: string }) {
  return (
    <Link href={href} className="glass-card rounded-2xl p-5 hover:border-primary/30 transition-all group">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + "20" }}>
          <Icon size={20} style={{ color }} />
        </div>
        <ChevronRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
      <p className="text-2xl font-black">{value.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground font-medium mt-0.5">{label}</p>
    </Link>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 size={36} className="animate-spin text-primary" />
    </div>
  );

  if (!data) return <div className="text-center text-muted-foreground py-20">Failed to load dashboard.</div>;

  const maxBrand = Math.max(...data.brandCounts.map(b => b.count), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of your site content and activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard icon={Smartphone} label="Total Devices" value={data.stats.devices} color="#3182CE" href="/admin/devices" />
        <StatCard icon={Tag} label="Brands" value={data.stats.brands} color="#805AD5" href="/admin/devices" />
        <StatCard icon={Newspaper} label="Articles" value={data.stats.articles} color="#38A169" href="/admin/news" />
        <StatCard icon={Users} label="Users" value={data.stats.users} color="#D69E2E" href="/admin/users" />
        <StatCard icon={Eye} label="Total Views" value={data.stats.views} color="#E53E3E" href="/admin/analytics" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Brand breakdown */}
        <div className="glass-card rounded-2xl p-5 lg:col-span-2">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
            <TrendingUp size={15} className="text-primary" /> Devices by Brand
          </h2>
          <div className="space-y-3">
            {data.brandCounts.map((b, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-semibold w-24 shrink-0 text-muted-foreground truncate">{b.name}</span>
                <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(b.count / maxBrand) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-bold w-10 text-right">{b.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Article categories */}
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
            <Newspaper size={15} className="text-primary" /> Articles by Category
          </h2>
          <div className="space-y-3">
            {data.catCounts.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No articles yet</p>}
            {data.catCounts.map((c, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-xs font-medium capitalize">{c.category}</span>
                <span className="text-xs font-black bg-primary/10 text-primary px-2 py-0.5 rounded-full">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent articles */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm flex items-center gap-2"><Newspaper size={14} className="text-primary" /> Recent Articles</h2>
            <Link href="/admin/news" className="text-xs text-primary font-semibold hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {data.recentArticles.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No articles yet</p>}
            {data.recentArticles.map((a, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold line-clamp-1">{a.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground capitalize">{a.category}</span>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5"><Eye size={9} />{a.views}</span>
                  </div>
                </div>
                <Link href={`/admin/news/${a.slug}`} className="text-[10px] text-primary font-semibold hover:underline shrink-0">Edit</Link>
              </div>
            ))}
          </div>
        </div>

        {/* Recent users */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm flex items-center gap-2"><Users size={14} className="text-primary" /> Recent Users</h2>
            <Link href="/admin/users" className="text-xs text-primary font-semibold hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {data.recentUsers.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No users yet</p>}
            {data.recentUsers.map((u, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0 text-xs font-black text-primary">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold line-clamp-1">{u.name}</p>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{u.email}</p>
                </div>
                <span className="text-[10px] text-muted-foreground flex items-center gap-0.5 shrink-0">
                  <Clock size={9} />{new Date(u.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
