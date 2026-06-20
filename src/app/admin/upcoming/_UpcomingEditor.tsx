"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export interface UpcomingFormData {
  slug: string; name: string; brand: string; brand_color: string;
  expected_price: string; launch_quarter: string; launch_date: string;
  status: string; chipset: string; ram: string; camera: string;
  battery: string; display: string; hype: number; followers: string; description: string;
}

const STATUSES = ["Rumored", "Confirmed", "Official"];

function slugify(t: string) { return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

export default function UpcomingEditor({ initialData, mode }: { initialData?: Partial<UpcomingFormData>; mode: "new" | "edit" }) {
  const router = useRouter();
  const [form, setForm] = useState<UpcomingFormData>({
    slug: initialData?.slug || "", name: initialData?.name || "",
    brand: initialData?.brand || "", brand_color: initialData?.brand_color || "#ff6e14",
    expected_price: initialData?.expected_price || "", launch_quarter: initialData?.launch_quarter || "",
    launch_date: initialData?.launch_date || "", status: initialData?.status || "Rumored",
    chipset: initialData?.chipset || "", ram: initialData?.ram || "",
    camera: initialData?.camera || "", battery: initialData?.battery || "",
    display: initialData?.display || "", hype: initialData?.hype || 0,
    followers: initialData?.followers || "", description: initialData?.description || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const set = <K extends keyof UpcomingFormData>(k: K, v: UpcomingFormData[K]) =>
    setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    if (!form.name || !form.slug) { setError("Name and slug required"); return; }
    setSaving(true); setError(""); setSuccess("");
    try {
      const url = mode === "new" ? "/api/admin/upcoming" : `/api/admin/upcoming/${form.slug}`;
      const method = mode === "new" ? "POST" : "PATCH";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Save failed"); setSaving(false); return; }
      setSuccess("Saved!");
      if (mode === "new") router.push(`/admin/upcoming/${form.slug}`);
    } catch { setError("Network error"); }
    setSaving(false);
  };

  const Field = ({ label, k, placeholder, type = "text" }: { label: string; k: keyof UpcomingFormData; placeholder?: string; type?: string }) => (
    <div>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">{label}</label>
      <input type={type} value={String(form[k])} onChange={e => set(k, (type === "number" ? Number(e.target.value) : e.target.value) as UpcomingFormData[typeof k])}
        className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
        placeholder={placeholder} />
    </div>
  );

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/upcoming" className="p-2 rounded-lg glass-card hover:border-primary/30 transition-all"><ArrowLeft size={15} /></Link>
          <h1 className="text-2xl font-black">{mode === "new" ? "Add Upcoming Phone" : "Edit Upcoming Phone"}</h1>
        </div>
        <button onClick={handleSave} disabled={saving} className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center gap-2">
          {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save</>}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">{error}</div>}
      {success && <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm px-4 py-3 rounded-xl">{success}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h3 className="font-bold text-sm">Basic Info</h3>
          <Field label="Name *" k="name" placeholder="Samsung Galaxy S26" />
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Slug *</label>
            <input value={form.slug} onChange={e => set("slug", e.target.value)} onBlur={() => { if (mode === "new" && !form.slug && form.name) set("slug", slugify(form.name)); }}
              readOnly={mode === "edit"}
              className={`w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all font-mono ${mode === "edit" ? "opacity-60 cursor-not-allowed" : ""}`} />
          </div>
          <Field label="Brand" k="brand" placeholder="Samsung" />
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Status</label>
            <select value={form.status} onChange={e => set("status", e.target.value)} className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all bg-transparent">
              {STATUSES.map(s => <option key={s} value={s} className="bg-gray-900">{s}</option>)}
            </select>
          </div>
          <Field label="Expected Price" k="expected_price" placeholder="$999" />
          <Field label="Launch Quarter" k="launch_quarter" placeholder="Q2 2026" />
          <Field label="Launch Date" k="launch_date" placeholder="March 2026" />
          <Field label="Hype Score" k="hype" type="number" />
          <Field label="Followers" k="followers" placeholder="12.5K" />
        </div>
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <h3 className="font-bold text-sm">Specs</h3>
          <Field label="Chipset" k="chipset" placeholder="Snapdragon 8 Elite 2" />
          <Field label="RAM" k="ram" placeholder="12GB / 16GB" />
          <Field label="Camera" k="camera" placeholder="200MP main" />
          <Field label="Battery" k="battery" placeholder="5500mAh" />
          <Field label="Display" k="display" placeholder="6.8&quot; AMOLED 120Hz" />
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Description</label>
            <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={5}
              className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none" />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Brand Color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.brand_color} onChange={e => set("brand_color", e.target.value)} className="w-10 h-10 rounded-lg border border-white/15 cursor-pointer bg-transparent" />
              <input value={form.brand_color} onChange={e => set("brand_color", e.target.value)} className="flex-1 glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all font-mono" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
