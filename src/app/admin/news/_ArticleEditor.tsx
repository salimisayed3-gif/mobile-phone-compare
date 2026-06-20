"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, ArrowLeft, Search, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";

export interface ArticleFormData {
  slug: string; title: string; excerpt: string; content: string;
  category: string; author: string; thumbnail_url: string;
  related_brand: string; is_featured: boolean;
}

const CATEGORIES = ["news", "review", "deep-dive", "comparison"];

interface ArticleSeo {
  seo_title: string; seo_description: string; keywords: string;
  og_title: string; og_image: string; twitter_title: string;
  twitter_description: string; noindex: boolean;
}

const EMPTY_SEO: ArticleSeo = {
  seo_title: "", seo_description: "", keywords: "",
  og_title: "", og_image: "", twitter_title: "",
  twitter_description: "", noindex: false,
};

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function ArticleEditor({
  initialData, mode,
}: {
  initialData?: Partial<ArticleFormData>;
  mode: "new" | "edit";
}) {
  const router = useRouter();
  const [form, setForm] = useState<ArticleFormData>({
    slug: initialData?.slug || "",
    title: initialData?.title || "",
    excerpt: initialData?.excerpt || "",
    content: initialData?.content || "",
    category: initialData?.category || "news",
    author: initialData?.author || "Editorial Team",
    thumbnail_url: initialData?.thumbnail_url || "",
    related_brand: initialData?.related_brand || "",
    is_featured: initialData?.is_featured ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [seo, setSeo] = useState<ArticleSeo>(EMPTY_SEO);
  const [seoOpen, setSeoOpen] = useState(false);
  const [savingSeo, setSavingSeo] = useState(false);
  const [seoMsg, setSeoMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const set = (key: keyof ArticleFormData, value: string | boolean) =>
    setForm(prev => ({ ...prev, [key]: value }));

  useEffect(() => {
    if (mode !== "edit" || !form.slug) return;
    fetch(`/api/admin/seo?page_key=${encodeURIComponent(`news:${form.slug}`)}`).
      then(r => r.json()).
      then(d => {
        if (d.meta) {
          setSeo({
            seo_title: d.meta.title || "",
            seo_description: d.meta.description || "",
            keywords: d.meta.keywords || "",
            og_title: d.meta.og_title || "",
            og_image: d.meta.og_image || "",
            twitter_title: d.meta.twitter_title || "",
            twitter_description: d.meta.twitter_description || "",
            noindex: !!d.meta.noindex,
          });
        }
      }).
      catch(() => {});
  }, [mode, form.slug]);

  const saveSeo = async () => {
    setSavingSeo(true); setSeoMsg(null);
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page_key: `news:${form.slug}`,
        title: seo.seo_title || null,
        description: seo.seo_description || null,
        keywords: seo.keywords || null,
        og_title: seo.og_title || null,
        og_image: seo.og_image || null,
        twitter_title: seo.twitter_title || null,
        twitter_description: seo.twitter_description || null,
        noindex: seo.noindex ? 1 : 0,
      }),
    });
    const data = await res.json();
    setSeoMsg(res.ok ? { type: "ok", text: "SEO saved!" } : { type: "err", text: data.error || "Failed" });
    setSavingSeo(false);
  };

  const handleTitleChange = (val: string) => {
    set("title", val);
    if (mode === "new") set("slug", slugify(val));
  };

  const handleSave = async () => {
    if (!form.title || !form.slug) { setError("Title and slug are required"); return; }
    setSaving(true); setError(""); setSuccess("");
    try {
      const url = mode === "new" ? "/api/admin/news" : `/api/admin/news/${form.slug}`;
      const method = mode === "new" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Save failed"); setSaving(false); return; }
      setSuccess("Saved successfully!");
      if (mode === "new") router.push(`/admin/news/${form.slug}`);
    } catch {
      setError("Network error");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/news" className="p-2 rounded-lg glass-card hover:border-primary/30 transition-all">
            <ArrowLeft size={15} />
          </Link>
          <div>
            <h1 className="text-2xl font-black">{mode === "new" ? "New Article" : "Edit Article"}</h1>
            {mode === "edit" && <p className="text-xs text-muted-foreground mt-0.5">{form.slug}</p>}
          </div>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center gap-2"
        >
          {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save</>}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">{error}</div>}
      {success && <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-4 py-3 rounded-xl">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Title *</label>
              <input
                value={form.title}
                onChange={e => handleTitleChange(e.target.value)}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                placeholder="Article title..."
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Slug *</label>
              <input
                value={form.slug}
                onChange={e => set("slug", e.target.value)}
                readOnly={mode === "edit"}
                className={`w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all font-mono ${mode === "edit" ? "opacity-60 cursor-not-allowed" : ""}`}
                placeholder="article-slug"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Excerpt</label>
              <textarea
                value={form.excerpt}
                onChange={e => set("excerpt", e.target.value)}
                rows={2}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
                placeholder="Short summary shown in article lists..."
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Content</label>
              <textarea
                value={form.content}
                onChange={e => set("content", e.target.value)}
                rows={14}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-y font-mono"
                placeholder="Full article content (HTML supported)..."
              />
              <p className="text-[10px] text-muted-foreground mt-1">HTML is supported. E.g. &lt;h2&gt;, &lt;p&gt;, &lt;strong&gt;, &lt;img&gt;</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-sm">Settings</h3>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Category</label>
              <select
                value={form.category}
                onChange={e => set("category", e.target.value)}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all bg-transparent"
              >
                {CATEGORIES.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Author</label>
              <input
                value={form.author}
                onChange={e => set("author", e.target.value)}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Related Brand</label>
              <input
                value={form.related_brand}
                onChange={e => set("related_brand", e.target.value)}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                placeholder="e.g. Samsung"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Thumbnail URL</label>
              <input
                value={form.thumbnail_url}
                onChange={e => set("thumbnail_url", e.target.value)}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                placeholder="https://..."
              />
              {form.thumbnail_url && (
                <img src={form.thumbnail_url} alt="thumb" className="mt-2 h-20 w-auto rounded-lg object-contain border border-white/10" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
              )}
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => set("is_featured", !form.is_featured)}
                className={`w-10 h-6 rounded-full transition-colors relative ${form.is_featured ? "bg-primary" : "bg-white/20"}`}
              >
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${form.is_featured ? "left-5" : "left-1"}`} />
              </div>
              <span className="text-sm font-medium">Featured Article</span>
            </label>
          </div>

            {mode === "edit" && (
            <div className="glass-card rounded-2xl p-4">
              <a href={`/news/${form.slug}`} target="_blank" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                View on site →
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Per-article SEO panel (edit mode only) */}
      {mode === "edit" && (
        <div className="glass-card rounded-2xl overflow-hidden">
          <button
            onClick={() => setSeoOpen(p => !p)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-2 font-bold text-sm"><Search size={14} className="text-primary" /> SEO Override for this Article</span>
            {seoOpen ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
          </button>

          {seoOpen && (
            <div className="px-5 pb-5 space-y-4 border-t border-white/10">
              <p className="text-[10px] text-muted-foreground pt-3">Override the auto-generated SEO for <span className="font-mono text-primary">/news/{form.slug}</span>. Leave blank to use auto-generated values from article content.</p>

              {seoMsg && (
                <div className={`text-xs px-3 py-2 rounded-xl border ${
                  seoMsg.type === "ok" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"
                }`}>{seoMsg.text}</div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 space-y-4">
                  {/* Meta title */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO Title</label>
                      <span className={`text-[10px] font-mono ${
                        seo.seo_title.length > 60 ? "text-red-400" : seo.seo_title.length > 50 ? "text-yellow-400" : seo.seo_title.length > 0 ? "text-green-400" : "text-muted-foreground"
                      }`}>{seo.seo_title.length}/60</span>
                    </div>
                    <input value={seo.seo_title} onChange={e => setSeo(p => ({ ...p, seo_title: e.target.value }))}
                      className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                      placeholder={`${form.title} | MobilePhoneCompare`} />
                  </div>

                  {/* Meta description */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO Description</label>
                      <span className={`text-[10px] font-mono ${
                        seo.seo_description.length > 160 ? "text-red-400" : seo.seo_description.length > 120 ? "text-green-400" : seo.seo_description.length > 0 ? "text-yellow-400" : "text-muted-foreground"
                      }`}>{seo.seo_description.length}/160</span>
                    </div>
                    <textarea value={seo.seo_description} onChange={e => setSeo(p => ({ ...p, seo_description: e.target.value }))} rows={2}
                      className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
                      placeholder={form.excerpt || "Compelling search description (150–160 chars)..."} />
                  </div>

                  {/* Keywords */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Keywords</label>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        {seo.keywords ? seo.keywords.split(",").filter(k => k.trim()).length : 0} keywords
                      </span>
                    </div>
                    <input value={seo.keywords} onChange={e => setSeo(p => ({ ...p, keywords: e.target.value }))}
                      className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                      placeholder={`${form.related_brand ? form.related_brand + ", " : ""}${form.category}, smartphone news, mobile review...`} />
                    <p className="text-[10px] text-muted-foreground mt-1">Comma-separated. 5–10 keywords recommended.</p>
                  </div>

                  {/* OG */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">OG Title</label>
                      <input value={seo.og_title} onChange={e => setSeo(p => ({ ...p, og_title: e.target.value }))}
                        className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="Override for social shares" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">OG Image URL</label>
                      <input value={seo.og_image} onChange={e => setSeo(p => ({ ...p, og_image: e.target.value }))}
                        className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder={form.thumbnail_url || "https://... (defaults to thumbnail)"} />
                    </div>
                  </div>

                  {/* Twitter */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Twitter Title</label>
                      <input value={seo.twitter_title} onChange={e => setSeo(p => ({ ...p, twitter_title: e.target.value }))}
                        className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="Defaults to OG/SEO title" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Twitter Description</label>
                      <input value={seo.twitter_description} onChange={e => setSeo(p => ({ ...p, twitter_description: e.target.value }))}
                        className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                        placeholder="Defaults to SEO description" />
                    </div>
                  </div>

                  {/* No-index */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">No-Index</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Hide this article from search engines.</p>
                    </div>
                    <div onClick={() => setSeo(p => ({ ...p, noindex: !p.noindex }))}
                      className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${seo.noindex ? "bg-red-500" : "bg-white/20"}`}>
                      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${seo.noindex ? "left-5" : "left-1"}`} />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button onClick={saveSeo} disabled={savingSeo}
                      className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center gap-2">
                      {savingSeo ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save SEO</>}
                    </button>
                  </div>
                </div>

                {/* SERP preview */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SERP Preview</p>
                  <div className="bg-white rounded-xl p-3 text-left space-y-0.5">
                    <p className="text-[10px] text-green-700 font-mono truncate">mobilephonecompare.com/news/{form.slug}</p>
                    <p className="text-sm text-blue-700 font-semibold line-clamp-2 leading-tight">
                      {seo.seo_title || (form.title ? `${form.title} | MobilePhoneCompare` : "Article title here...")}
                    </p>
                    <p className="text-[11px] text-gray-600 line-clamp-2 leading-snug">
                      {seo.seo_description || form.excerpt || "No description set — search engines may auto-generate one."}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className={`flex items-center gap-1.5 text-[10px] ${
                      seo.seo_title.length >= 10 && seo.seo_title.length <= 60 ? "text-green-400" : seo.seo_title.length > 0 ? "text-red-400" : "text-muted-foreground"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        seo.seo_title.length >= 10 && seo.seo_title.length <= 60 ? "bg-green-400" : seo.seo_title.length > 0 ? "bg-red-400" : "bg-white/20"
                      }`} />
                      Title: {seo.seo_title.length > 0 ? `${seo.seo_title.length} chars` : "auto-generated"}
                    </div>
                    <div className={`flex items-center gap-1.5 text-[10px] ${
                      seo.seo_description.length >= 120 && seo.seo_description.length <= 160 ? "text-green-400" : seo.seo_description.length > 0 ? "text-yellow-400" : "text-muted-foreground"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        seo.seo_description.length >= 120 && seo.seo_description.length <= 160 ? "bg-green-400" : seo.seo_description.length > 0 ? "bg-yellow-400" : "bg-white/20"
                      }`} />
                      Desc: {seo.seo_description.length > 0 ? `${seo.seo_description.length} chars` : "auto-generated"}
                    </div>
                    <div className={`flex items-center gap-1.5 text-[10px] ${
                      seo.keywords.split(",").filter(k => k.trim()).length >= 5 ? "text-green-400" : seo.keywords.length > 0 ? "text-yellow-400" : "text-muted-foreground"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        seo.keywords.split(",").filter(k => k.trim()).length >= 5 ? "bg-green-400" : seo.keywords.length > 0 ? "bg-yellow-400" : "bg-white/20"
                      }`} />
                      Keywords: {seo.keywords ? seo.keywords.split(",").filter(k => k.trim()).length : 0}
                    </div>
                    <div className={`flex items-center gap-1.5 text-[10px] ${seo.noindex ? "text-red-400" : "text-green-400"}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${seo.noindex ? "bg-red-400" : "bg-green-400"}`} />
                      {seo.noindex ? "No-index ON" : "Indexable"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
