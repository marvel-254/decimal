"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  FileBarChart2,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Search,
  Settings,
  UserPlus,
  Users,
  Wallet,
  Wifi,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string; icon: LucideIcon; badge?: string };
type NavGroup = { label: string; items: NavItem[] };
type PortalKey = "principal" | "teacher" | "parent" | "super";

type PortalConfig = {
  key: PortalKey;
  label: string;
  userName: string;
  userRole: string;
  userInitials: string;
  groups: NavGroup[];
  bottomNav: Array<{ label: string; href: string; icon: LucideIcon; more?: boolean }>;
};

const principalPortal: PortalConfig = {
  key: "principal",
  label: "Principal",
  userName: "Grace Mwangi",
  userRole: "Principal",
  userInitials: "GM",
  groups: [
    { label: "Overview", items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }] },
    {
      label: "School",
      items: [
        { label: "Students", href: "/students", icon: GraduationCap },
        { label: "Staff", href: "/staff", icon: Users },
        { label: "Attendance", href: "/attendance", icon: CalendarCheck, badge: "12" },
        { label: "Academics", href: "/academics", icon: BookOpen },
      ],
    },
    {
      label: "Operations",
      items: [
        { label: "Fees & Finance", href: "/finance", icon: Wallet },
        { label: "Admissions", href: "/admissions", icon: UserPlus, badge: "3" },
        { label: "Timetable", href: "/timetable", icon: CalendarDays },
        { label: "Communication", href: "/communication", icon: MessageSquare },
      ],
    },
    {
      label: "Administration",
      items: [
        { label: "Reports", href: "/reports", icon: FileBarChart2 },
        { label: "Office", href: "/office", icon: Building2 },
        { label: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ],
  bottomNav: [
    { label: "Home", href: "/dashboard", icon: LayoutDashboard },
    { label: "Students", href: "/students", icon: GraduationCap },
    { label: "Timetable", href: "/timetable", icon: CalendarDays },
    { label: "Finance", href: "/finance", icon: Wallet },
    { label: "More", href: "#more", icon: MoreHorizontal, more: true },
  ],
};

const teacherPortal: PortalConfig = {
  key: "teacher",
  label: "Teacher",
  userName: "James Kamau",
  userRole: "Mathematics · Grade 8A",
  userInitials: "JK",
  groups: [
    {
      label: "My day",
      items: [
        { label: "Today", href: "/teacher#today", icon: LayoutDashboard },
        { label: "My timetable", href: "/teacher#timetable", icon: CalendarDays },
        { label: "My students", href: "/teacher#students", icon: GraduationCap },
      ],
    },
    {
      label: "Work",
      items: [
        { label: "Attendance", href: "/teacher#tasks", icon: CalendarCheck, badge: "1" },
        { label: "Academics", href: "/teacher#tasks", icon: BookOpen },
        { label: "Communication", href: "/teacher#messages", icon: MessageSquare },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/teacher#profile", icon: Settings }],
    },
  ],
  bottomNav: [
    { label: "Today", href: "/teacher#today", icon: LayoutDashboard },
    { label: "Timetable", href: "/teacher#timetable", icon: CalendarDays },
    { label: "Students", href: "/teacher#students", icon: GraduationCap },
    { label: "Tasks", href: "/teacher#tasks", icon: CalendarCheck },
    { label: "More", href: "#more", icon: MoreHorizontal, more: true },
  ],
};

const parentPortal: PortalConfig = {
  key: "parent",
  label: "Parent",
  userName: "Mary Wanjiku",
  userRole: "Parent · Jane Wanjiku",
  userInitials: "MW",
  groups: [
    {
      label: "My child",
      items: [
        { label: "Overview", href: "/parent#overview", icon: LayoutDashboard },
        { label: "Children", href: "/parent#children", icon: GraduationCap },
        { label: "Attendance", href: "/parent#attendance", icon: CalendarCheck },
      ],
    },
    {
      label: "School life",
      items: [
        { label: "Fees", href: "/parent#fees", icon: Wallet },
        { label: "Academics", href: "/parent#academics", icon: BookOpen },
        { label: "Timetable", href: "/parent#timetable", icon: CalendarDays },
        { label: "Messages", href: "/parent#messages", icon: MessageSquare },
      ],
    },
    {
      label: "Account",
      items: [{ label: "Profile", href: "/parent#profile", icon: Settings }],
    },
  ],
  bottomNav: [
    { label: "Home", href: "/parent#overview", icon: LayoutDashboard },
    { label: "Child", href: "/parent#children", icon: GraduationCap },
    { label: "Fees", href: "/parent#fees", icon: Wallet },
    { label: "Messages", href: "/parent#messages", icon: MessageSquare },
    { label: "More", href: "#more", icon: MoreHorizontal, more: true },
  ],
};

const superPortal: PortalConfig = {
  key: "super",
  label: "Super Admin",
  userName: "David Njoroge",
  userRole: "Platform Administrator",
  userInitials: "DN",
  groups: [
    {
      label: "Platform",
      items: [
        { label: "Dashboard", href: "/super-admin#overview", icon: LayoutDashboard },
        { label: "Schools", href: "/super-admin#schools", icon: Building2 },
        { label: "Users", href: "/super-admin#users", icon: Users },
        { label: "Monitoring", href: "/super-admin#monitoring", icon: FileBarChart2 },
      ],
    },
    {
      label: "Administration",
      items: [
        { label: "Communication", href: "/communication", icon: MessageSquare },
        { label: "Audit logs", href: "/super-admin#monitoring", icon: BookOpen },
        { label: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ],
  bottomNav: [
    { label: "Overview", href: "/super-admin#overview", icon: LayoutDashboard },
    { label: "Schools", href: "/super-admin#schools", icon: Building2 },
    { label: "Users", href: "/super-admin#users", icon: Users },
    { label: "Monitoring", href: "/super-admin#monitoring", icon: FileBarChart2 },
    { label: "More", href: "#more", icon: MoreHorizontal, more: true },
  ],
};

function getPortal(pathname: string): { key: PortalKey; config: PortalConfig } {
  if (pathname.startsWith("/teacher")) return { key: "teacher", config: teacherPortal };
  if (pathname.startsWith("/parent")) return { key: "parent", config: parentPortal };
  if (pathname.startsWith("/super-admin")) return { key: "super", config: superPortal };
  return { key: "principal", config: principalPortal };
}

function isActive(pathname: string, href: string, portalBase: string) {
  if (href.includes("#")) {
    return pathname === portalBase && href.startsWith(`${portalBase}#`);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({
  portal,
  portalBase,
  pathname,
  onNavigate,
  userName,
  userRole,
  userInitials,
  organizationName,
  onLogout,
}: {
  portal: PortalConfig;
  portalBase: string;
  pathname: string;
  onNavigate?: () => void;
  userName: string;
  userRole: string;
  userInitials: string;
  organizationName: string;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[32px] border border-white/80 bg-white/75 text-ink shadow-clay-card backdrop-blur-xl">
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/70 px-5">
        <Link href="/" className="flex items-center gap-2.5" onClick={onNavigate}>
          <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2 shadow-clay-button">
            <Image src="/logo-mark.png" alt="" width={28} height={32} className="h-7 w-auto brightness-0 invert" />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-lg font-black tracking-tight text-ink">Decimal</span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
              {portal.key === "principal" || portal.key === "teacher" || portal.key === "parent" ? "CBE School OS" : "Platform Console"}
            </span>
          </span>
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-ink shadow-clay-button active:scale-90 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* School context */}
      <div className="px-3 pt-3">
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-[22px] bg-[#F4F0FA] px-3.5 py-3 text-left shadow-clay-pressed-sm transition-transform hover:scale-[1.01]"
        >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F9A8D4] to-[#DB2777] text-[11px] font-bold text-white shadow-clay-soft">
              {(organizationName || "GV").slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-ink">{organizationName || "Green Valley Academy"}</span>
              <span className="block text-[11px] font-medium text-muted">Term 1, 2026 · Nairobi</span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        </button>
        {portal.key !== "principal" && (
          <p className="mt-2.5 inline-flex items-center gap-1.5 px-1 text-[11px] font-bold text-muted">
            <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#FCD34D] to-[#F59E0B]" aria-hidden />
            {portal.label} portal preview
          </p>
        )}
      </div>

      <nav className="scrollbar-thin mt-3 flex-1 overflow-y-auto px-3 pb-4" aria-label={`${portal.label} navigation`}>
        {portal.groups.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  portal.key === "principal" || !item.href.includes("#")
                    ? isActive(pathname, item.href, portalBase)
                    : false;
                const anchorActive =
                  item.href.includes("#") && pathname === portalBase && item.href === `${portalBase}#${portal.key === "teacher" ? "today" : portal.key === "parent" ? "overview" : "overview"}`;
                return (
                  <li key={`${item.label}-${item.href}`}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active || anchorActive ? "page" : undefined}
                      className={cn(
                        "group flex min-h-11 items-center gap-3 rounded-[18px] px-3 py-2.5 text-sm font-bold transition-all duration-200",
                        active || anchorActive
                          ? "bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white shadow-clay-button"
                          : "text-muted hover:-translate-y-0.5 hover:bg-primary/10 hover:text-primary",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active || anchorActive ? "text-white" : "text-muted group-hover:text-primary",
                        )}
                        aria-hidden
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={cn(
                            "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                            active || anchorActive
                              ? "bg-white/25 text-white"
                              : "bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] text-white shadow-clay-soft",
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/70 p-4">
        <div className="mb-3 flex items-center gap-2 rounded-[18px] bg-[#F4F0FA] px-3 py-2.5 text-xs font-bold text-muted shadow-clay-pressed-sm">
          <Wifi className="h-4 w-4 text-[#059669]" strokeWidth={2.5} aria-hidden />
          <span className="flex-1">All changes synced</span>
          <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669]" aria-hidden />
        </div>
        <div className="flex items-center gap-2.5 rounded-[18px] px-1 py-1">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-xs font-bold text-white shadow-clay-button">
            {userInitials}
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-bold text-ink">{userName}</p>
            <p className="truncate text-[11px] font-bold uppercase tracking-wide text-muted">{userRole}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-muted shadow-clay-soft transition-all hover:-translate-y-0.5 hover:text-[#DB2777] active:scale-90"
          >
            <LogOut className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/dashboard";
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const { key, config } = getPortal(pathname);
  const portalBase =
    key === "teacher" ? "/teacher" : key === "parent" ? "/parent" : key === "super" ? "/super-admin" : "";

  const userName = user?.name || config.userName;
  const userRole = user?.role === "principal" ? "Principal" : user?.role || config.userRole;
  const userInitials = userName.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const allItems = config.groups.flatMap((g) => g.items);
  const currentItem = allItems.find((item) =>
    key === "principal" ? isActive(pathname, item.href, portalBase) : item.href.replace(/#.*/, "") === pathname && !item.href.includes("#"),
  );
  const pageTitle = currentItem?.label ?? (key === "teacher" ? "Today" : key === "parent" ? "Overview" : key === "super" ? "Overview" : "Workspace");

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-4 left-4 z-40 hidden w-[252px] lg:block">
        <SidebarContent
          portal={config}
          portalBase={portalBase}
          pathname={pathname}
          userName={userName}
          userRole={userRole}
          userInitials={userInitials}
          organizationName={user?.organizationName || "Green Valley Academy"}
          onLogout={logout}
        />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            className="absolute inset-0 bg-[#332F3A]/35 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-4 left-4 w-[280px] max-w-[85vw]">
          <SidebarContent
            portal={config}
            portalBase={portalBase}
            pathname={pathname}
            onNavigate={() => setDrawerOpen(false)}
            userName={userName}
            userRole={userRole}
            userInitials={userInitials}
            organizationName={user?.organizationName || "Green Valley Academy"}
            onLogout={logout}
          />
          </div>
        </div>
      )}

      <div className="lg:pl-[284px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-white/70 bg-white/65 px-4 shadow-[0_10px_28px_rgba(160,150,180,0.12)] backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ink shadow-clay-button active:scale-90 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-medium text-muted">
              {config.label} <span className="mx-1 text-line">/</span> Green Valley Academy
            </p>
            <p className="truncate font-serif text-base font-extrabold text-ink">{pageTitle}</p>
          </div>

          <div className="hidden items-center md:flex">
            <label className="relative block w-56 lg:w-72">
              <span className="sr-only">Search Decimal</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                placeholder="Search students, staff, invoices…"
                className="h-11 w-full rounded-[18px] bg-[#EFEBF5] pl-10 pr-12 text-sm font-medium text-ink shadow-clay-pressed-sm placeholder:text-muted transition-all focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary/20"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-[24px] bg-white px-2 py-1 text-[10px] font-bold text-muted shadow-clay-soft lg:block">
                ⌘K
              </kbd>
            </label>
          </div>

          <div className="hidden items-center gap-1.5 rounded-full bg-pastel-green px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-pastel-text-green shadow-clay-soft xl:flex">
            <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669]" aria-hidden />
            Online
          </div>

          <button
            type="button"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink shadow-clay-soft transition-all hover:-translate-y-0.5 hover:shadow-clay-button active:scale-90"
            aria-label="Notifications (3 unread)"
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden />
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#FB7185] to-[#E11D48] ring-2 ring-white" aria-hidden />
          </button>

        <div className="hidden items-center gap-2 rounded-full bg-white/80 py-1 pl-1 pr-3 shadow-clay-soft transition-all hover:-translate-y-0.5 sm:flex"
          aria-label="Account menu"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-xs font-bold text-white shadow-clay-button">
            {userInitials}
          </span>
          <ChevronDown className="h-4 w-4 text-muted" aria-hidden />
        </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav
        className="fixed inset-x-3 bottom-3 z-30 flex rounded-[28px] border border-white/80 bg-white/80 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-clay-card backdrop-blur-xl lg:hidden"
        aria-label="Primary"
      >
        {config.bottomNav.map((item) => {
          const active = item.more
            ? false
            : key === "principal"
              ? isActive(pathname, item.href, portalBase)
              : item.href.replace(/#.*/, "") === pathname && item.href.endsWith(key === "teacher" ? "#today" : "#overview");
          const content = (
            <>
              <item.icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted")} strokeWidth={2.5} aria-hidden />
              <span className={cn("text-[10px] font-bold", active ? "text-primary" : "text-muted")}>{item.label}</span>
            </>
          );
          if (item.more) {
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex flex-1 flex-col items-center justify-center gap-0.5 py-2"
              >
                {content}
              </button>
            );
          }
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 py-2"
            >
              {content}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function AppShellHelpLink() {
  return (
    <Link href="/" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-muted shadow-clay-soft hover:text-primary">
      <HelpCircle className="h-3.5 w-3.5" aria-hidden />
      Help
    </Link>
  );
}
