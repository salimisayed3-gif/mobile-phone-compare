"use client";

import { useState, useEffect } from "react";
import { Save, Loader2 } from "lucide-react";

interface Settings {
  site_name: string; site_tagline: string; contact_email: string;
  footer_text: string; maintenance_mode: string;
  og_default_image: string; google_analytics_id: string;
}

const DEFAULTS: Settings = {
  site_name: "MobilePhoneCompare",
  site_tagline: "The ultimate mobile phone specifications database",
  contact_email: "",
  footer_text: "",
  maintenance_mode: "0",
  og_default_image: "",
  google_analytics_id: "",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(r => r.json())
      .then(d => { setSettings({ ...DEFAULTS, ...d.settings }); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const set = (k: keyof Settings, v: string) => setSettings(prev => ({ ...prev, [k]: v }));

  const save = async () => {
    setSaving(true); setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    setMsg(res.ok ? { type: "ok", text: "Settings saved!" } : { type: "err", text: data.error || "Save failed" });
    setSaving(false);
  };

  const Field = ({ label, k, placeholder, type = "text" }: { label: string; k: keyof Settings; placeholder?: string; type?: string }) => (
    <div>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">{label}</label>
      <input type={type} value={settings[k]} onChange={e => set(k, e.target.value)}
        className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all"
        placeholder={placeholder} />
    </div>
  );

  if (loading) return <div className="flex items-center justify-center min-h-[40vh]"><Loader2 size={28} className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Global site configuration</p>
      </div>

      {msg && (
        <div className={`text-sm px-4 py-3 rounded-xl border ${msg.type === "ok" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
          {msg.text}
        </div>
      )}

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-sm">Site Identity</h3>
        <Field label="Site Name" k="site_name" placeholder="MobilePhoneCompare" />
        <Field label="Site Tagline" k="site_tagline" placeholder="The ultimate mobile phone specifications database" />
        <Field label="Contact Email" k="contact_email" placeholder="admin@example.com" type="email" />
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Footer Text</label>
          <textarea value={settings.footer_text} onChange={e => set("footer_text", e.target.value)} rows={2}
            className="w-full glass border border-white/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
            placeholder="Custom footer text..." />
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-sm">SEO & Analytics</h3>
        <Field label="Default OG Image URL" k="og_default_image" placeholder="https://mobilephonecompare.com/og-default.jpg" />
        <Field label="Google Analytics Measurement ID" k="google_analytics_id" placeholder="G-XXXXXXXXXX" />
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="font-bold text-sm">Maintenance</h3>
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => set("maintenance_mode", settings.maintenance_mode === "1" ? "0" : "1")}
            className={`w-10 h-6 rounded-full transition-colors relative ${settings.maintenance_mode === "1" ? "bg-red-500" : "bg-white/20"}`}
          >
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.maintenance_mode === "1" ? "left-5" : "left-1"}`} />
          </div>
          <div>
            <p className="text-sm font-medium">Maintenance Mode</p>
            <p className="text-xs text-muted-foreground">Show a maintenance page to all visitors</p>
          </div>
        </label>
      </div>

      <div className="flex justify-end">
        <button onClick={save} disabled={saving}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center gap-2">
          {saving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save Settings</>}
        </button>
      </div>
    </div>
  );
}
