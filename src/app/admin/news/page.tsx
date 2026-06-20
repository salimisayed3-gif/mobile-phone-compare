"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Star, Eye, Loader2, RefreshCw } from "lucide-react";

interface Article {
  id: number; slug: string; title: string; category: string;
  author: string; is_featured: number; views: number; published_at: string;
}

const CAT_COLORS: Record<string, string> = {
  news: "bg-blue-500/15 text-blue-400",
  review: "bg-green-500/15 text-green-400",
  "deep-dive": "bg-purple-500/15 text-purple-400",
  comparison: "bg-red-500/15 text-red-400",
};

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/news?${params}`);
    const data = await res.json();
    setArticles(data.articles || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (slug: string) => {
    if (!confirm(`Delete article "${slug}"? This cannot be undone.`)) return;
    setDeleting(slug);
    await fetch(`/api/admin/news/${slug}`, { method: "DELETE" });
    setDeleting(null);
    load();
  };

  const pages = Math.ceil(total / 20);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">News & Articles</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} total articles</p>
        </div>
        <Link href="/admin/news/new" className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2 w-fit">
          <Plus size={15} /> New Article
        </Link>
      </div>

      {/* Search */}
      <div className="glass-card rounded-xl p-3 flex items-center gap-3">
        <Search size={15} className="text-muted-foreground shrink-0" />
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by title or author..."
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
        <button onClick={load} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
          <RefreshCw size={13} className="text-muted-foreground" />
        </button>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
        ) : articles.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-sm">No articles found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Author</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Views</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Published</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map(a => (
                  <tr key={a.id} className="border-b border-white/5 hover:bg-white/3 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {a.is_featured === 1 && <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" />}
                        <span className="font-medium line-clamp-1 max-w-[280px]">{a.title}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{a.slug}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${CAT_COLORS[a.category] || "bg-gray-500/15 text-gray-400"}`}>
                        {a.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{a.author}</td>
                    <td className="px-4 py-3 text-right hidden sm:table-cell">
                      <span className="flex items-center gap-1 justify-end text-muted-foreground">
                        <Eye size={11} />{a.views}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                      {new Date(a.published_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Link href={`/admin/news/${a.slug}`} className="p-1.5 rounded-lg hover:bg-primary/15 hover:text-primary transition-colors">
                          <Pencil size={13} />
                        </Link>
                        <button
                          onClick={() => handleDelete(a.slug)}
                          disabled={deleting === a.slug}
                          className="p-1.5 rounded-lg hover:bg-red-500/15 hover:text-red-400 transition-colors disabled:opacity-50"
                        >
                          {deleting === a.slug ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg glass-card text-xs font-semibold disabled:opacity-40 hover:border-primary/30 transition-all">Prev</button>
          <span className="text-xs text-muted-foreground">Page {page} of {pages}</span>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1.5 rounded-lg glass-card text-xs font-semibold disabled:opacity-40 hover:border-primary/30 transition-all">Next</button>
        </div>
      )}
    </div>
  );
}
