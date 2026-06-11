import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, Briefcase, Calendar, Search, Sun, Moon, Menu, X, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";

const NAV_ITEMS = [
  { href: "/", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/candidates", label: "المتقدمون", icon: Users },
  { href: "/jobs", label: "الوظائف", icon: Briefcase },
  { href: "/interviews", label: "المقابلات", icon: Calendar },
  { href: "/search", label: "البحث المتقدم", icon: Search },
];

function SidebarContent({ location, onNavClick }: { location: string; onNavClick?: () => void }) {
  const { logout } = useAuth();
  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-sidebar-border">
        <h1 className="text-lg font-bold tracking-tight leading-snug">إدارة الموارد البشرية</h1>
        <p className="text-xs text-sidebar-foreground/50 mt-0.5">نظام التوظيف الذكي</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        <ul className="space-y-0.5 px-3">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>
                <div
                  onClick={onNavClick}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all cursor-pointer text-sm",
                    location === item.href
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm"
                      : "hover:bg-sidebar-accent/50 text-sidebar-foreground/75 hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon className={cn("w-4 h-4 shrink-0", location === item.href ? "opacity-100" : "opacity-70")} />
                  <span>{item.label}</span>
                  {location === item.href && (
                    <div className="mr-auto w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0">
            HR
          </div>
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-medium truncate">أحمد محمد</span>
            <span className="text-xs text-sidebar-foreground/55">مدير التوظيف</span>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded-md hover:bg-sidebar-accent/60 text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, toggle } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans rtl">
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-sidebar border-l border-sidebar-border text-sidebar-foreground hidden md:flex flex-col shrink-0">
        <SidebarContent location={location} />
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={cn(
          "fixed top-0 right-0 h-full w-72 z-50 bg-sidebar border-l border-sidebar-border text-sidebar-foreground flex flex-col md:hidden transition-transform duration-300 ease-in-out shadow-2xl",
          drawerOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-sidebar-border">
          <h1 className="text-base font-bold">إدارة الموارد البشرية</h1>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-sidebar-accent/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarContent location={location} onNavClick={() => setDrawerOpen(false)} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 md:px-6 shrink-0">
          {/* Hamburger — mobile only */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors text-foreground"
            onClick={() => setDrawerOpen(true)}
            aria-label="فتح القائمة"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* App name — mobile only, centered */}
          <span className="md:hidden text-base font-bold absolute right-1/2 translate-x-1/2 pointer-events-none">
            {NAV_ITEMS.find(n => n.href === location)?.label ?? "إدارة الموارد البشرية"}
          </span>

          {/* Spacer desktop */}
          <div className="hidden md:block" />

          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-border bg-background hover:bg-muted transition-colors text-foreground"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
