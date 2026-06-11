import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, Briefcase, Calendar, Search, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/use-theme";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { theme, toggle } = useTheme();

  const navItems = [
    { href: "/", label: "لوحة التحكم", icon: LayoutDashboard },
    { href: "/candidates", label: "المتقدمون", icon: Users },
    { href: "/jobs", label: "الوظائف", icon: Briefcase },
    { href: "/interviews", label: "المقابلات", icon: Calendar },
    { href: "/search", label: "البحث المتقدم", icon: Search },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans rtl">
      {/* Sidebar (Right side in RTL) */}
      <aside className="w-64 bg-sidebar border-l border-sidebar-border text-sidebar-foreground hidden md:flex flex-col">
        <div className="p-6 border-b border-sidebar-border flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">إدارة الموارد البشرية</h1>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer",
                      location === item.href
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
              HR
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-medium">أحمد محمد</span>
              <span className="text-xs text-sidebar-foreground/60">مدير التوظيف</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header bar */}
        <header className="h-14 bg-card border-b border-border flex items-center justify-between px-6 shrink-0">
          <div className="md:hidden">
            <h1 className="text-lg font-bold tracking-tight">إدارة الموارد البشرية</h1>
          </div>
          <div className="hidden md:block" />
          {/* Dark mode toggle */}
          <button
            onClick={toggle}
            aria-label={theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-border bg-background hover:bg-muted transition-colors text-foreground"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <div className="flex-1 overflow-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
