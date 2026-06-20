"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, Download, RefreshCw, Eye, Twitter, Globe, Tag, Search } from "lucide-react";

interface SeoMeta {
  page_key: string; title: string; description: string; keywords: string;
  og_title: string; og_image: string; canonical: string; json_ld: string;
  noindex: boolean; twitter_card: string; twitter_title: string;
  twitter_description: string; twitter_image: string; schema_type: string;
}

const PAGE_KEYS = [
  { key: "home", label: "Home Page", url: "/" },
  { key: "phone-finder", label: "Phone Finder", url: "/phone-finder" },
  { key: "top-10", label: "Top 10 Phones", url: "/top-10" },
  { key: "brands", label: "Brands", url: "/brands" },
  { key: "compare", label: "Compare Phones", url: "/compare" },
  { key: "news", label: "News & Reviews", url: "/news" },
  { key: "upcoming", label: "Upcoming Phones", url: "/upcoming" },
];

const TWITTER_CARDS = ["summary_large_image", "summary", "app", "player"];
const SCHEMA_TYPES = ["", "WebPage", "WebSite", "CollectionPage", "ItemList", "Article", "Organization", "FAQPage"];

const EMPTY: SeoMeta = {
  page_key: "", title: "", description: "", keywords: "",
  og_title: "", og_image: "", canonical: "", json_ld: "",
  noindex: false, twitter_card: "summary_large_image",
  twitter_title: "", twitter_description: "", twitter_image: "", schema_type: "",
};

export default function AdminSeoPage() {
  const [selectedKey, setSelectedKey] = useState("home");
  const [form, setForm] = useState<SeoMeta>({ ...EMPTY, page_key: "home" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [robotsTxt, setRobotsTxt] = useState("");
  const [savingRobots, setSavingRobots] = useState(false);
  const [robotsLoaded, setRobotsLoaded] = useState(false);

  const loadMeta = async (key: string) => {
    setLoading(true); setMsg(null);
    const res = await fetch(`/api/admin/seo?page_key=${encodeURIComponent(key)}`);
    const data = await res.json();
    if (data.meta) {
      setForm({ ...EMPTY, ...data.meta, noindex: !!data.meta.noindex });
    } else {
      setForm({ ...EMPTY, page_key: key });
    }
    setLoading(false);
  };

  const loadRobots = async () => {
    const res = await fetch("/api/admin/robots");
    const data = await res.json();
    setRobotsTxt(data.content || `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: https://mobilephonecompare.com/sitemap.xml`);
    setRobotsLoaded(true);
  };

  useEffect(() => { loadMeta(selectedKey); }, [selectedKey]);
  useEffect(() => { loadRobots(); }, []);

  const set = <K extends keyof SeoMeta>(k: K, v: SeoMeta[K]) => setForm(prev => ({ ...prev, [k]: v }));

  const saveMeta = async () => {
    setSaving(true); setMsg(null);
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, page_key: selectedKey }),
    });
    const data = await res.json();
    setMsg(res.ok ? { type: "ok", text: "Saved!" } : { type: "err", text: data.error || "Save failed" });
    setSaving(false);
  };

  const saveRobots = async () => {
    setSavingRobots(true);
    await fetch("/api/admin/robots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: robotsTxt }) });
    setSavingRobots(false);
  };

  const downloadSitemap = async () => {
    const res = await fetch("/sitemap.xml");
    const text = await res.text();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/xml" }));
    a.download = "sitemap.xml"; a.click();
  };

  const generateJsonLd = () => {
    if (!form.schema_type) return;
    const canonical = form.canonical || `https://mobilephonecompare.com${pageInfo?.url || '/'}`;
    const title = form.title || pageInfo?.label || 'MobilePhoneCompare';
    const description = form.description || '';
    const templates: Record<string, object> = {
      WebSite: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'MobilePhoneCompare', url: 'https://mobilephonecompare.com', description: 'The ultimate mobile phone specifications database.', potentialAction: { '@type': 'SearchAction', target: 'https://mobilephonecompare.com/phone-finder?q={search_term_string}', 'query-input': 'required name=search_term_string' } },
      WebPage: { '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: canonical, description },
      CollectionPage: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: canonical, description },
      ItemList: { '@context': 'https://schema.org', '@type': 'ItemList', name: title, url: canonical, numberOfItems: 10 },
      Article: { '@context': 'https://schema.org', '@type': 'Article', headline: title, url: canonical, description, author: { '@type': 'Organization', name: 'MobilePhoneCompare' }, publisher: { '@type': 'Organization', name: 'MobilePhoneCompare', logo: { '@type': 'ImageObject', url: 'https://mobilephonecompare.com/favicon.svg' } } },
      Organization: { '@context': 'https://schema.org', '@type': 'Organization', name: 'MobilePhoneCompare', url: 'https://mobilephonecompare.com', logo: 'https://mobilephonecompare.com/favicon.svg', sameAs: [] },
      FAQPage: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'Example question?', acceptedAnswer: { '@type': 'Answer', text: 'Example answer.' } }] },
    };
    const template = templates[form.schema_type];
    if (template) set('json_ld', JSON.stringify(template, null, 2));
  };

  const strKeys = ['title','description','keywords','og_title','og_image','canonical','json_ld','twitter_card','twitter_title','twitter_description','twitter_image','schema_type'] as const;
  type StrKey = typeof strKeys[number];
  const Field = ({ label, k, placeholder, rows, hint }: { label: string; k: StrKey; placeholder?: string; rows?: number; hint?: string }) => (
    <div>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">{label}</label>
      {rows ? (
        <textarea value={form[k] as string} onChange={e => set(k, e.target.value)} rows={rows}
          className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-y font-mono"
          placeholder={placeholder} />
      ) : (
        <input value={form[k] as string} onChange={e => set(k, e.target.value)}
          className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
          placeholder={placeholder} />
      )}
      {hint && <p className="text-[10px] text-muted-foreground mt-1">{hint}</p>}
    </div>
  );

  const titleLen = form.title.length;
  const descLen = form.description.length;
  const kwCount = form.keywords ? form.keywords.split(',').filter(k => k.trim()).length : 0;
  const pageInfo = PAGE_KEYS.find(p => p.key === selectedKey);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-black">SEO Manager</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage meta tags, keywords, Open Graph, Twitter Card, JSON-LD, sitemap and robots.txt</p>
      </div>

      {/* Page selector */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {PAGE_KEYS.map(p => (
            <button key={p.key} onClick={() => setSelectedKey(p.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedKey === p.key ? 'bg-primary text-white' : 'glass border border-white/15 hover:border-primary/30'
              }`}>
              {p.label}
            </button>
          ))}
          <button onClick={() => loadMeta(selectedKey)} className="ml-auto p-1.5 rounded-lg hover:bg-white/10 transition-colors">
            <RefreshCw size={14} className="text-muted-foreground" />
          </button>
        </div>
      </div>

      {msg && (
        <div className={`text-sm px-4 py-3 rounded-xl border ${msg.type === 'ok' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 size={24} className="animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* Left: main editor */}
          <div className="xl:col-span-2 space-y-4">

            {/* Basic SEO */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2"><Search size={14} className="text-primary" /> Basic SEO</h3>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Meta Title</label>
                  <span className={`text-[10px] font-mono ${titleLen > 60 ? 'text-red-400' : titleLen > 50 ? 'text-yellow-400' : 'text-green-400'}`}>
                    {titleLen}/60
                  </span>
                </div>
                <input value={form.title} onChange={e => set('title', e.target.value)}
                  className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder={`${pageInfo?.label} | MobilePhoneCompare`} />
                <p className="text-[10px] text-muted-foreground mt-1">Ideal: 50–60 chars. Shown in Google search results and browser tab.</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Meta Description</label>
                  <span className={`text-[10px] font-mono ${descLen > 160 ? 'text-red-400' : descLen > 140 ? 'text-yellow-400' : descLen > 0 ? 'text-green-400' : 'text-muted-foreground'}`}>
                    {descLen}/160
                  </span>
                </div>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3}
                  className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
                  placeholder="Compelling description for search results (150–160 chars)..." />
                <p className="text-[10px] text-muted-foreground mt-1">Shown under title in search results. Doesn&apos;t directly affect ranking but impacts click-through rate.</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Keywords</label>
                  <span className="text-[10px] font-mono text-muted-foreground">{kwCount} keywords</span>
                </div>
                <input value={form.keywords} onChange={e => set('keywords', e.target.value)}
                  className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder="smartphone comparison, best phones 2026, mobile specs..." />
                <p className="text-[10px] text-muted-foreground mt-1">Comma-separated. 5–10 targeted keywords recommended. Used in &lt;meta name=&quot;keywords&quot;&gt; and also embedded in JSON-LD.</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Canonical URL</label>
                <input value={form.canonical} onChange={e => set('canonical', e.target.value)}
                  className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder={`https://mobilephonecompare.com${pageInfo?.url || '/'}`} />
                <p className="text-[10px] text-muted-foreground mt-1">Prevents duplicate content. Leave blank to use default URL.</p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">No-Index / No-Follow</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Prevents search engines from indexing this page. Use for admin or duplicate pages.</p>
                </div>
                <div onClick={() => set('noindex', !form.noindex)}
                  className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${form.noindex ? 'bg-red-500' : 'bg-white/20'}`}>
                  <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${form.noindex ? 'left-5' : 'left-1'}`} />
                </div>
              </div>
            </div>

            {/* Open Graph */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2"><Globe size={14} className="text-primary" /> Open Graph (Facebook / LinkedIn / Slack)</h3>
              <Field label="OG Title" k="og_title" placeholder="Override for social shares — leave blank to use Meta Title" />
              <Field label="OG Image URL" k="og_image" placeholder="https://mobilephonecompare.com/og.jpg" hint="Recommended: 1200×630px. Shown when shared on social media." />
            </div>

            {/* Twitter Card */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2"><Twitter size={14} className="text-primary" /> Twitter Card</h3>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Card Type</label>
                <select value={form.twitter_card} onChange={e => set('twitter_card', e.target.value)}
                  className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 bg-transparent">
                  {TWITTER_CARDS.map(c => <option key={c} value={c} className="bg-gray-900">{c}</option>)}
                </select>
                <p className="text-[10px] text-muted-foreground mt-1">summary_large_image shows a big image preview — recommended for most pages.</p>
              </div>
              <Field label="Twitter Title" k="twitter_title" placeholder="Defaults to OG Title or Meta Title" />
              <Field label="Twitter Description" k="twitter_description" placeholder="Defaults to Meta Description" />
              <Field label="Twitter Image URL" k="twitter_image" placeholder="Defaults to OG Image" />
            </div>

            {/* Structured data */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2"><Tag size={14} className="text-primary" /> Structured Data (JSON-LD)</h3>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Schema Type</label>
                <select value={form.schema_type} onChange={e => set('schema_type', e.target.value)}
                  className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 bg-transparent">
                  {SCHEMA_TYPES.map(s => <option key={s} value={s} className="bg-gray-900">{s || '— None —'}</option>)}
                </select>
                <p className="text-[10px] text-muted-foreground mt-1">Optional shortcut. If set, auto-generates basic JSON-LD. The custom JSON-LD below always takes priority.</p>
              </div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Custom JSON-LD</label>
                {form.schema_type && (
                  <button onClick={generateJsonLd} className="text-[10px] text-primary font-semibold hover:underline flex items-center gap-1">
                    ↺ Generate from {form.schema_type}
                  </button>
                )}
              </div>
              <textarea value={form.json_ld} onChange={e => set('json_ld', e.target.value)} rows={7}
                className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-y font-mono"
                placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "WebPage"\n}`} />
              <p className="text-[10px] text-muted-foreground">Injected as &lt;script type=&quot;application/ld+json&quot;&gt; for rich results in Google. <a href="https://schema.org" target="_blank" className="text-primary hover:underline">schema.org reference →</a></p>
            </div>

            <div className="flex justify-end">
              <button onClick={saveMeta} disabled={saving}
                className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center gap-2">
                {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save All Meta</>}
              </button>
            </div>
          </div>

          {/* Right: SERP preview + tools */}
          <div className="space-y-4">

            {/* SERP Preview */}
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wide text-muted-foreground flex items-center gap-2"><Eye size={12} /> SERP Preview</h3>
              <div className="bg-white rounded-xl p-3 text-left space-y-0.5">
                <p className="text-[10px] text-green-700 font-mono truncate">mobilephonecompare.com{pageInfo?.url}</p>
                <p className="text-sm text-blue-700 font-semibold line-clamp-2 leading-tight hover:underline cursor-pointer">
                  {form.title || `${pageInfo?.label} | MobilePhoneCompare`}
                </p>
                <p className="text-[11px] text-gray-600 line-clamp-2 leading-snug">
                  {form.description || 'No description set — search engines may auto-generate one from page content.'}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className={`flex items-center gap-1.5 text-[10px] ${titleLen >= 10 && titleLen <= 60 ? 'text-green-400' : 'text-red-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${titleLen >= 10 && titleLen <= 60 ? 'bg-green-400' : 'bg-red-400'}`} />
                  Title: {titleLen} chars {titleLen > 60 ? '(too long)' : titleLen < 10 ? '(too short)' : '(good)'}
                </div>
                <div className={`flex items-center gap-1.5 text-[10px] ${descLen >= 120 && descLen <= 160 ? 'text-green-400' : descLen > 0 ? 'text-yellow-400' : 'text-muted-foreground'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${descLen >= 120 && descLen <= 160 ? 'bg-green-400' : descLen > 0 ? 'bg-yellow-400' : 'bg-white/20'}`} />
                  Desc: {descLen} chars {descLen > 160 ? '(too long)' : descLen < 120 && descLen > 0 ? '(short)' : descLen === 0 ? '(missing)' : '(good)'}
                </div>
                <div className={`flex items-center gap-1.5 text-[10px] ${kwCount >= 5 ? 'text-green-400' : kwCount > 0 ? 'text-yellow-400' : 'text-muted-foreground'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${kwCount >= 5 ? 'bg-green-400' : kwCount > 0 ? 'bg-yellow-400' : 'bg-white/20'}`} />
                  Keywords: {kwCount} {kwCount === 0 ? '(add 5–10)' : kwCount < 5 ? '(add more)' : '(good)'}
                </div>
                <div className={`flex items-center gap-1.5 text-[10px] ${form.noindex ? 'text-red-400' : 'text-green-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${form.noindex ? 'bg-red-400' : 'bg-green-400'}`} />
                  {form.noindex ? 'No-index ON (hidden from Google)' : 'Indexable (visible to Google)'}
                </div>
              </div>
            </div>

            {/* OG preview */}
            {(form.og_image || form.title) && (
              <div className="glass-card rounded-2xl p-5 space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wide text-muted-foreground">Social Share Preview</h3>
                <div className="border border-white/15 rounded-xl overflow-hidden text-left">
                  {form.og_image && (
                    <img src={form.og_image} alt="OG" className="w-full h-28 object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  )}
                  <div className="p-3 space-y-0.5">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">mobilephonecompare.com</p>
                    <p className="text-xs font-bold line-clamp-1">{form.og_title || form.title || pageInfo?.label}</p>
                    <p className="text-[10px] text-muted-foreground line-clamp-2">{form.description}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Sitemap */}
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wide text-muted-foreground">Sitemap</h3>
              <p className="text-[10px] text-muted-foreground">Auto-generated from all devices, articles, and brand pages.</p>
              <div className="flex flex-col gap-2">
                <a href="/sitemap.xml" target="_blank" className="glass border border-white/15 hover:border-primary/30 px-3 py-2 rounded-xl text-xs font-semibold transition-all text-center">View sitemap.xml</a>
                <button onClick={downloadSitemap} className="flex items-center justify-center gap-2 glass border border-white/15 hover:border-primary/30 px-3 py-2 rounded-xl text-xs font-semibold transition-all">
                  <Download size={12} /> Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* robots.txt */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <h2 className="font-bold text-sm">robots.txt</h2>
        {robotsLoaded && (
          <>
            <textarea value={robotsTxt} onChange={e => setRobotsTxt(e.target.value)} rows={10}
              className="w-full glass border border-white/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all resize-y font-mono" />
            <div className="flex justify-between items-center flex-wrap gap-3">
              <a href="/robots.txt" target="_blank" className="text-xs text-primary font-semibold hover:underline">View live robots.txt →</a>
              <button onClick={saveRobots} disabled={savingRobots}
                className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center gap-2">
                {savingRobots ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save robots.txt</>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
