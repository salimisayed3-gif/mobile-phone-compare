"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Loader2 } from "lucide-react";

interface UpcomingPhone {
  id: number; slug: string; name: string; brand: string;
  status: string; launch_quarter: string; expected_price: string; hype: number;
}

const STATUS_COLORS: Record<string, string> = {
  Confirmed: "bg-green-500/15 text-green-400",
  Official: "bg-blue-500/15 text-blue-400",
  Rumored: "bg-yellow-500/15 text-yellow-400",
};

export default function AdminUpcomingPage() {
  const [phones, setPhones] = useState<UpcomingPhone[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/upcoming?${params}`);
    const data = await res.json();
    setPhones(data.upcoming || []);
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (slug: string) => {
    if (!confirm(`Delete "${slug}"?`)) return;
    setDeleting(slug);
    await fetch(`/api/admin/upcoming/${slug}`, { method: "DELETE" });
    setDeleting(null);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Upcoming Phones</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{phones.length} total</p>
        </div>
        <Link href="/admin/upcoming/new" className="bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2 w-fit">
          <Plus size={15} /> Add Phone
        </Link>
      </div>

      <div className="glass-card rounded-xl p-3 flex items-center gap-3">
        <Search size={15} className="text-muted-foreground shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or brand..." className="flex-1 bg-transparent text-sm focus:outline-none" />
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
        ) : phones.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-sm">No upcoming phones found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Brand</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Quarter</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Price</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Hype</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {phones.map(p => (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/3 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{p.brand}</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[p.status] || "bg-gray-500/15 text-gray-400"}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.launch_quarter}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.expected_price}</td>
                    <td className="px-4 py-3 hidden sm:table-cell text-right font-bold">{p.hype}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Link href={`/admin/upcoming/${p.slug}`} className="p-1.5 rounded-lg hover:bg-primary/15 hover:text-primary transition-colors"><Pencil size={13} /></Link>
                        <button onClick={() => handleDelete(p.slug)} disabled={deleting === p.slug} className="p-1.5 rounded-lg hover:bg-red-500/15 hover:text-red-400 transition-colors disabled:opacity-50">
                          {deleting === p.slug ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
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
    </div>
  );
}
