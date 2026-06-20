"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, ExternalLink, Loader2, CheckCircle, XCircle, Globe, X, Save } from "lucide-react";

interface Device {
  id: number; name: string; brand: string; gsmarena_url: string;
  thumbnail_url: string; os: string; ram: string; scraped_at: string; has_specs: number;
}

interface DeviceSeo {
  seo_title: string; seo_description: string; keywords: string;
  og_image: string; noindex: boolean;
}

const EMPTY_DEV_SEO: DeviceSeo = { seo_title: "", seo_description: "", keywords: "", og_image: "", noindex: false };

function slugFromUrl(url: string) {
  const m = url.match(/\/([^/]+)\.php$/);
  return m ? m[1] : url;
}

function DeviceSeoModal({ device, onClose }: { device: Device; onClose: () => void }) {
  const slug = slugFromUrl(device.gsmarena_url);
  const [seo, setSeo] = useState<DeviceSeo>(EMPTY_DEV_SEO);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/seo?page_key=${encodeURIComponent(`phone:${slug}`)}`)
      .then(r => r.json())
      .then(d => {
        if (d.meta) setSeo({
          seo_title: d.meta.title || "",
          seo_description: d.meta.description || "",
          keywords: d.meta.keywords || "",
          og_image: d.meta.og_image || "",
          noindex: !!d.meta.noindex,
        });
        setLoadingMeta(false);
      })
      .catch(() => setLoadingMeta(false));
  }, [slug]);

  const save = async () => {
    setSaving(true); setMsg(null);
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page_key: `phone:${slug}`,
        title: seo.seo_title || null,
        description: seo.seo_description || null,
        keywords: seo.keywords || null,
        og_image: seo.og_image || null,
        noindex: seo.noindex ? 1 : 0,
      }),
    });
    const data = await res.json();
    setMsg(res.ok ? { type: "ok", text: "SEO saved!" } : { type: "err", text: data.error || "Failed" });
    setSaving(false);
  };

  const kwCount = seo.keywords ? seo.keywords.split(",").filter(k => k.trim()).length : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="glass-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-bold text-sm">SEO Override — {device.name}</h2>
            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">/phone/{slug}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"><X size={15} /></button>
        </div>

        {loadingMeta ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-primary" /></div>
        ) : (
          <div className="p-5 space-y-4">
            <p className="text-[10px] text-muted-foreground">Overrides the auto-generated SEO for this device page. Leave blank to use auto-generated values from device specs.</p>

            {msg && (
              <div className={`text-xs px-3 py-2 rounded-xl border ${msg.type === "ok" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
                {msg.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                {/* SEO Title */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO Title</label>
                    <span className={`text-[10px] font-mono ${seo.seo_title.length > 60 ? "text-red-400" : seo.seo_title.length > 0 ? "text-green-400" : "text-muted-foreground"}`}>
                      {seo.seo_title.length}/60
                    </span>
                  </div>
                  <input value={seo.seo_title} onChange={e => setSeo(p => ({ ...p, seo_title: e.target.value }))}
                    className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                    placeholder={`${device.name} Full Specifications & Price | MobilePhoneCompare`} />
                </div>

                {/* SEO Description */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SEO Description</label>
                    <span className={`text-[10px] font-mono ${seo.seo_description.length > 160 ? "text-red-400" : seo.seo_description.length > 120 ? "text-green-400" : seo.seo_description.length > 0 ? "text-yellow-400" : "text-muted-foreground"}`}>
                      {seo.seo_description.length}/160
                    </span>
                  </div>
                  <textarea value={seo.seo_description} onChange={e => setSeo(p => ({ ...p, seo_description: e.target.value }))} rows={3}
                    className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
                    placeholder={`${device.name} full specifications — chipset, RAM, camera, battery. Compare prices on MobilePhoneCompare.`} />
                </div>

                {/* Keywords */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Keywords</label>
                    <span className="text-[10px] font-mono text-muted-foreground">{kwCount} keywords</span>
                  </div>
                  <input value={seo.keywords} onChange={e => setSeo(p => ({ ...p, keywords: e.target.value }))}
                    className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                    placeholder={`${device.name}, ${device.brand}, ${device.name} specs, ${device.name} price, ${device.name} review`} />
                  <p className="text-[10px] text-muted-foreground mt-1">Comma-separated. 5–10 recommended.</p>
                </div>

                {/* OG Image */}
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">OG Image URL</label>
                  <input value={seo.og_image} onChange={e => setSeo(p => ({ ...p, og_image: e.target.value }))}
                    className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
                    placeholder={device.thumbnail_url || "Defaults to device thumbnail"} />
                </div>

                {/* No-index */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">No-Index</p>
                    <p className="text-[10px] text-muted-foreground">Hide from search engines.</p>
                  </div>
                  <div onClick={() => setSeo(p => ({ ...p, noindex: !p.noindex }))}
                    className={`w-10 h-6 rounded-full transition-colors relative cursor-pointer ${seo.noindex ? "bg-red-500" : "bg-white/20"}`}>
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${seo.noindex ? "left-5" : "left-1"}`} />
                  </div>
                </div>
              </div>

              {/* SERP preview */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SERP Preview</p>
                <div className="bg-white rounded-xl p-3 text-left space-y-0.5">
                  <p className="text-[10px] text-green-700 font-mono truncate">mobilephonecompare.com/phone/{slug}</p>
                  <p className="text-sm text-blue-700 font-semibold line-clamp-2 leading-tight">
                    {seo.seo_title || `${device.name} Full Specifications & Price | MobilePhoneCompare`}
                  </p>
                  <p className="text-[11px] text-gray-600 line-clamp-3 leading-snug">
                    {seo.seo_description || `${device.name} full specifications from ${device.brand}. Compare prices, read reviews and explore complete specs on MobilePhoneCompare.`}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className={`flex items-center gap-1.5 text-[10px] ${seo.seo_title.length >= 10 && seo.seo_title.length <= 60 ? "text-green-400" : seo.seo_title.length > 0 ? "text-red-400" : "text-muted-foreground"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${seo.seo_title.length >= 10 && seo.seo_title.length <= 60 ? "bg-green-400" : seo.seo_title.length > 0 ? "bg-red-400" : "bg-white/20"}`} />
                    Title: {seo.seo_title.length > 0 ? `${seo.seo_title.length} chars` : "auto-generated"}
                  </div>
                  <div className={`flex items-center gap-1.5 text-[10px] ${seo.seo_description.length >= 120 && seo.seo_description.length <= 160 ? "text-green-400" : seo.seo_description.length > 0 ? "text-yellow-400" : "text-muted-foreground"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${seo.seo_description.length >= 120 && seo.seo_description.length <= 160 ? "bg-green-400" : seo.seo_description.length > 0 ? "bg-yellow-400" : "bg-white/20"}`} />
                    Desc: {seo.seo_description.length > 0 ? `${seo.seo_description.length} chars` : "auto-generated"}
                  </div>
                  <div className={`flex items-center gap-1.5 text-[10px] ${kwCount >= 5 ? "text-green-400" : kwCount > 0 ? "text-yellow-400" : "text-muted-foreground"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${kwCount >= 5 ? "bg-green-400" : kwCount > 0 ? "bg-yellow-400" : "bg-white/20"}`} />
                    Keywords: {kwCount}
                  </div>
                  <div className={`flex items-center gap-1.5 text-[10px] ${seo.noindex ? "text-red-400" : "text-green-400"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${seo.noindex ? "bg-red-400" : "bg-green-400"}`} />
                    {seo.noindex ? "No-index ON" : "Indexable"}
                  </div>
                </div>

                <button onClick={save} disabled={saving}
                  className="w-full bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save SEO</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [seoDevice, setSeoDevice] = useState<Device | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "30" });
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/devices?${params}`);
    const data = await res.json();
    setDevices(data.devices || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const pages = Math.ceil(total / 30);

  return (
    <div className="space-y-4">
      {seoDevice && <DeviceSeoModal device={seoDevice} onClose={() => setSeoDevice(null)} />}

      <div>
        <h1 className="text-2xl font-black">Devices</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{total.toLocaleString()} total devices</p>
      </div>

      <div className="glass-card rounded-xl p-3 flex items-center gap-3">
        <Search size={15} className="text-muted-foreground shrink-0" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search devices..." className="flex-1 bg-transparent text-sm focus:outline-none" />
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
        ) : devices.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-sm">No devices found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Device</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Brand</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">OS</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">RAM</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Specs</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {devices.map(d => {
                  const slug = slugFromUrl(d.gsmarena_url);
                  return (
                    <tr key={d.id} className="border-b border-white/5 hover:bg-white/3 transition-colors last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {d.thumbnail_url
                            ? <img src={d.thumbnail_url} alt={d.name} className="w-8 h-8 object-contain rounded shrink-0" />
                            : <div className="w-8 h-8 rounded bg-primary/10 shrink-0" />}
                          <span className="font-medium line-clamp-1">{d.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{d.brand}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">{d.os ? d.os.split(",")[0] : "—"}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">{d.ram || "—"}</td>
                      <td className="px-4 py-3 hidden sm:table-cell text-center">
                        {d.has_specs
                          ? <CheckCircle size={14} className="text-green-400 mx-auto" />
                          : <XCircle size={14} className="text-red-400/50 mx-auto" />}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 justify-end">
                          <button onClick={() => setSeoDevice(d)} title="SEO override" className="p-1.5 rounded-lg hover:bg-green-500/15 hover:text-green-400 transition-colors text-muted-foreground">
                            <Globe size={13} />
                          </button>
                          <Link href={`/phone/${slug}`} target="_blank" className="p-1.5 rounded-lg hover:bg-primary/15 hover:text-primary transition-colors">
                            <ExternalLink size={13} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
