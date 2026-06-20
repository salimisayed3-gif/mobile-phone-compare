"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Trash2, Shield, ShieldOff, Loader2 } from "lucide-react";

interface User {
  id: number; name: string; email: string;
  is_admin: number; created_at: string; wishlist_count: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/admin/users?${params}`);
    const data = await res.json();
    setUsers(data.users || []);
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const toggleAdmin = async (u: User) => {
    if (!confirm(`${u.is_admin ? "Remove" : "Grant"} admin rights for ${u.name}?`)) return;
    setActing(u.id);
    await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_admin: !u.is_admin }),
    });
    setActing(null);
    load();
  };

  const deleteUser = async (u: User) => {
    if (!confirm(`Delete user "${u.name}" (${u.email})? This cannot be undone.`)) return;
    setActing(u.id);
    await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    setActing(null);
    load();
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black">Users</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{users.length} total users</p>
      </div>

      <div className="glass-card rounded-xl p-3 flex items-center gap-3">
        <Search size={15} className="text-muted-foreground shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="flex-1 bg-transparent text-sm focus:outline-none" />
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary" /></div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-sm">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">User</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden md:table-cell">Email</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden sm:table-cell">Wishlist</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase hidden lg:table-cell">Joined</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Role</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-white/5 hover:bg-white/3 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center shrink-0 text-xs font-black text-primary">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground text-xs">{u.email}</td>
                    <td className="px-4 py-3 hidden sm:table-cell text-center text-muted-foreground">{u.wishlist_count}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {u.is_admin
                        ? <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary">Admin</span>
                        : <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/10 text-muted-foreground">User</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => toggleAdmin(u)}
                          disabled={acting === u.id}
                          title={u.is_admin ? "Remove admin" : "Grant admin"}
                          className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${u.is_admin ? "hover:bg-yellow-500/15 hover:text-yellow-400" : "hover:bg-primary/15 hover:text-primary"}`}
                        >
                          {acting === u.id ? <Loader2 size={13} className="animate-spin" /> : u.is_admin ? <ShieldOff size={13} /> : <Shield size={13} />}
                        </button>
                        <button
                          onClick={() => deleteUser(u)}
                          disabled={acting === u.id}
                          className="p-1.5 rounded-lg hover:bg-red-500/15 hover:text-red-400 transition-colors disabled:opacity-50"
                        >
                          <Trash2 size={13} />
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
