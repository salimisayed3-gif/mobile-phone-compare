"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Clock, ChevronRight, ArrowLeft, Newspaper,
  Eye, User, Tag, Loader2, AlertCircle
} from "lucide-react";

interface Article {
  id: number; slug: string; title: string; excerpt?: string; content?: string;
  category: string; author: string; thumbnail_url?: string; related_brand?: string;
  published_at: string; is_featured: number; views: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  news: "bg-blue-600", review: "bg-green-600",
  "deep-dive": "bg-purple-600", comparison: "bg-red-600",
};
const CATEGORY_LABELS: Record<string, string> = {
  news: "News", review: "Review", "deep-dive": "Deep Dive", comparison: "Comparison",
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3600000);
  if (h < 24) return `${h || 1}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function ArticlePageClient({ slug }: { slug: string }) {
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/news/${slug}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError(data.error); setLoading(false); return; }
        setArticle(data.article);
        setLoading(false);
        const cat = data.article.category;
        fetch(`/api/news?category=${cat}&limit=4`)
          .then(r => r.json())
          .then(d => setRelated((d.articles || []).filter((a: Article) => a.slug !== slug).slice(0, 3)))
          .catch(() => {});
      })
      .catch(() => { setError("Failed to load article."); setLoading(false); });
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 size={40} className="animate-spin text-primary" />
        <p className="text-muted-foreground text-sm">Loading article...</p>
      </div>
      <Footer />
    </div>
  );

  if (error || !article) return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4">
        <div className="glass-card rounded-2xl p-10 text-center max-w-md">
          <AlertCircle size={48} className="text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Article Not Found</h2>
          <p className="text-muted-foreground text-sm mb-6">{error || "This article doesn't exist."}</p>
          <Link href="/news" className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors">
            Back to News
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <div className="px-4 pt-4 pb-1">
        <nav className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <ChevronRight size={12} />
          <Link href="/news" className="hover:text-primary transition-colors">News</Link>
          <ChevronRight size={12} />
          <span className="text-foreground font-medium truncate max-w-[200px]">{article.title}</span>
        </nav>
      </div>
      <div className="px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <article className="lg:col-span-2">
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, #ff6e14, #ff6e1440)" }} />
              {article.thumbnail_url && (
                <div className="w-full h-56 md:h-72 flex items-center justify-center bg-primary/5 overflow-hidden">
                  <img src={article.thumbnail_url} alt={article.title} className="h-full w-auto max-w-full object-contain drop-shadow-2xl p-4" />
                </div>
              )}
              <div className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className={`text-white text-xs font-bold px-3 py-1 rounded-full ${CATEGORY_COLORS[article.category] || "bg-gray-600"}`}>
                    {CATEGORY_LABELS[article.category] || article.category}
                  </span>
                  {article.related_brand && (
                    <span className="text-xs bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-full font-medium">{article.related_brand}</span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-foreground mb-4 leading-tight">{article.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b border-white/10">
                  <span className="flex items-center gap-1.5"><User size={13} className="text-primary" /><span className="font-semibold text-foreground">{article.author}</span></span>
                  <span className="flex items-center gap-1.5"><Clock size={13} />{timeAgo(article.published_at)}</span>
                  <span className="flex items-center gap-1.5"><Eye size={13} />{article.views} views</span>
                  {article.related_brand && <span className="flex items-center gap-1.5"><Tag size={13} />{article.related_brand}</span>}
                </div>
                {article.content ? (
                  <div className="prose prose-invert prose-sm max-w-none text-foreground/90 leading-relaxed" dangerouslySetInnerHTML={{ __html: article.content }} />
                ) : article.excerpt ? (
                  <p className="text-base text-foreground/80 leading-relaxed">{article.excerpt}</p>
                ) : (
                  <div className="flex flex-col items-center py-10 text-center gap-3">
                    <Newspaper size={40} className="text-muted-foreground opacity-30" />
                    <p className="text-muted-foreground text-sm">Full article content coming soon.</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4">
              <Link href="/news" className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft size={14} /> Back to News
              </Link>
            </div>
          </article>
          <aside className="space-y-4">
            {related.length > 0 && (
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Newspaper size={14} className="text-primary" /> Related Articles</h3>
                <div className="space-y-4">
                  {related.map((r, i) => (
                    <Link key={i} href={`/news/${r.slug}`} className="flex gap-3 group">
                      <div className="w-16 h-16 rounded-xl shrink-0 flex items-center justify-center overflow-hidden border border-white/10 bg-primary/5">
                        {r.thumbnail_url ? <img src={r.thumbnail_url} alt={r.title} className="h-14 w-auto object-contain group-hover:scale-105 transition-transform" /> : <Newspaper size={18} className="text-primary/30" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className={`text-white text-[9px] font-bold px-1.5 py-0.5 rounded ${CATEGORY_COLORS[r.category] || "bg-gray-600"} mb-1 inline-block`}>{CATEGORY_LABELS[r.category] || r.category}</span>
                        <p className="text-xs font-semibold group-hover:text-primary transition-colors line-clamp-2">{r.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1"><Clock size={9} />{timeAgo(r.published_at)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="glass-card rounded-2xl p-5">
              <h3 className="font-bold text-sm mb-3">Browse News</h3>
              <div className="space-y-2">
                {[
                  { label: "All News", href: "/news", color: "bg-blue-600" },
                  { label: "Reviews", href: "/news?cat=review", color: "bg-green-600" },
                  { label: "Deep Dives", href: "/news?cat=deep-dive", color: "bg-purple-600" },
                  { label: "Comparisons", href: "/news?cat=comparison", color: "bg-red-600" },
                ].map((item, i) => (
                  <Link key={i} href={item.href} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 transition-colors group">
                    <span className={`w-2 h-2 rounded-full ${item.color} shrink-0`} />
                    <span className="text-xs font-medium group-hover:text-primary transition-colors">{item.label}</span>
                    <ChevronRight size={11} className="ml-auto text-muted-foreground" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
}
