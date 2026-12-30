"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Coffee,
  FolderTree,
  Boxes,
  ShoppingBag,
  Users,
  CalendarClock,
  MapPin,
  TicketPercent,
  MessageSquareQuote,
  Award,
  Newspaper,
  Mail,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Coffee },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Reservations", href: "/admin/reservations", icon: CalendarClock },
  { label: "Locations", href: "/admin/locations", icon: MapPin },
  { label: "Coupons", href: "/admin/coupons", icon: TicketPercent },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquareQuote },
  { label: "Loyalty", href: "/admin/loyalty", icon: Award },
  { label: "Journal", href: "/admin/journal", icon: Newspaper },
  { label: "Newsletter", href: "/admin/newsletter", icon: Mail },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  async function handleLogout() {
    await logout();
    router.push("/admin/login");
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-30 bg-espresso text-cream px-5 h-16 flex items-center justify-between border-b border-cream/15">
        <span className="font-editorial text-xl tracking-wider uppercase">
          Brume Admin
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={sidebarOpen}
          className="p-2"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-espresso/60 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-espresso text-cream flex flex-col border-r border-cream/15 transition-transform duration-300 lg:static lg:translate-x-0 shrink-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6 border-b border-cream/15 flex items-center justify-between">
          <div>
            <p className="font-editorial text-2xl tracking-[0.06em] uppercase">
              Atelier Brume
            </p>
            <p className="text-[10px] uppercase tracking-[0.26em] text-caramel-light mt-1">
              Operations Console
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1 text-cream/75 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex-1 overflow-y-auto py-4 px-3 space-y-1"
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors",
                  active
                    ? "bg-caramel text-espresso font-semibold"
                    : "text-cream/85 hover:bg-cream/[0.07] hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-cream/15 space-y-2 text-xs">
          {user && (
            <p className="px-2 text-[11px] text-cream/75 truncate">
              {user.email}
            </p>
          )}
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-cream/85 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-red-300 hover:text-red-200 transition-colors text-left"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        <header className="bg-cream-soft border-b border-espresso/15 px-5 sm:px-6 md:px-10 py-6">
          <h1 className="font-editorial text-3xl md:text-4xl text-espresso">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-coffee mt-1">{subtitle}</p>
          )}
        </header>

        <div className="p-5 sm:p-6 md:p-10">{children}</div>
      </div>
    </div>
  );
}
