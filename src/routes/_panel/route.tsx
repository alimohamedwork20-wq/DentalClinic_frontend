import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, CalendarDays, Stethoscope, ClipboardList, BadgeDollarSign,
  Webhook, LogOut, Sparkles, Menu, X, ShieldCheck, KeyRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthService } from "@/services/AuthService";

export const Route = createFileRoute("/_panel")({
  component: Layout,
});

const items = [
  { to: "/dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { to: "/appointments", label: "المواعيد والحجوزات", icon: CalendarDays },
  { to: "/patients", label: "سجلات المرضى", icon: Users },
  { to: "/visits", label: "سجل الزيارات", icon: ClipboardList },
  { to: "/services", label: "الخدمات والأسعار", icon: BadgeDollarSign },
  { to: "/doctors", label: "الأطباء", icon: Stethoscope },
  { to: "/integrations", label: "إعدادات الربط (N8N)", icon: Webhook },
  { to: "/roles", label: "إدارة الأدوار", icon: ShieldCheck, policy: "AbpIdentity.Roles" },
  { to: "/permissions", label: "إدارة الصلاحيات", icon: KeyRound, policy: "AbpPermissionManagement.ManagePermissions" },
] as const;

function Layout() {
  const loc = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [grantedPolicies, setGrantedPolicies] = useState<Record<string, boolean>>({});
  useEffect(() => {
    AuthService.getApplicationConfiguration()
      .then((configuration) => setGrantedPolicies(configuration?.auth?.grantedPolicies || {}))
      .catch(() => setGrantedPolicies({}));
  }, []);
  const visibleItems = items.filter((item) => !("policy" in item) || grantedPolicies[item.policy] === true);
  const handleLogout = async () => {
    try { await AuthService.logout(); } catch { /* clear local UI even if the session already expired */ }
    window.location.href = "/auth";
  };
  useEffect(() => setMobileOpen(false), [loc.pathname]);

  return (
    <div className="flex min-h-screen">
      {mobileOpen && <div className="fixed inset-0 z-30 bg-foreground/30 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0",
          mobileOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-2 px-5 py-6">
          <div className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><Sparkles className="h-5 w-5" /></span>
            عيادة الابتسامة
          </div>
          <button className="md:hidden" onClick={() => setMobileOpen(false)} aria-label="إغلاق"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {visibleItems.map((it) => (
            <Link
              key={it.to}
              to={it.to}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-primary !text-sidebar-primary-foreground font-semibold hover:bg-sidebar-primary" }}
            >
              <it.icon className="h-5 w-5" />
              {it.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <div className="mb-1 text-sm font-semibold">مدير العيادة</div>
          <div className="mb-3 text-xs opacity-70">وضع تجريبي — بيانات وهمية</div>
          <button type="button" onClick={() => void handleLogout()} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-sidebar-accent">
            <LogOut className="h-4 w-4" /> تسجيل الخروج
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b bg-card px-4 py-3 md:hidden">
          <button onClick={() => setMobileOpen(true)} aria-label="القائمة"><Menu className="h-6 w-6" /></button>
          <span className="font-display font-bold">عيادة الابتسامة</span>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
