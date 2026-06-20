"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Newspaper, Smartphone, Users, Search,
  BarChart2, Settings, LogOut, Menu, X, Shield, Zap, ChevronRight
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/news", label: "News & Articles", icon: Newspaper },
  { href: "/admin/upcoming", label: "Upcoming Phones", icon: Zap },
  { href: "/admin/devices", label: "Devices", icon: Smartphone },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/seo", label: "SEO Manager", icon: Search },
  { href: "/admin/scraper", label: "Scraper Dashboard", icon: Smartphone },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-foreground/95 border-r border-white/10 w-60 shrink-0">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Shield size={18} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-black leading-none">Admin Panel</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">MobilePhoneCompare</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(item => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              target={(item as any).external ? "_blank" : undefined}
              rel={(item as any).external ? "noopener noreferrer" : undefined}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                active
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              <item.icon size={16} className={active ? "text-white" : "text-muted-foreground group-hover:text-primary"} />
              {item.label}
              {active && <ChevronRight size={12} className="ml-auto opacity-70" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-all w-full"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen page-bg flex">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 border-b border-white/10 bg-foreground/50 backdrop-blur-sm flex items-center px-4 gap-3 shrink-0 sticky top-0 z-40">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors">
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground flex-1">
            <Link href="/admin" className="hover:text-primary transition-colors font-medium">Admin</Link>
            {pathname !== "/admin" && (
              <>
                <ChevronRight size={11} />
                <span className="text-foreground font-semibold capitalize">
                  {pathname.split("/").filter(Boolean).slice(1).join(" / ")}
                </span>
              </>
            )}
          </nav>
          <Link href="/" target="_blank" className="text-xs text-muted-foreground hover:text-primary transition-colors font-medium hidden sm:block">
            View Site →
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
