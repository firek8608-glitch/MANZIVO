"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  Briefcase,
  GraduationCap,
  Columns3,
  BarChart3,
  Map as MapIcon,
  Bot,
  Users,
  FlaskConical,
  Award,
  UserCircle,
  ShieldCheck,
  CalendarClock,
  Menu,
  X,
  LogOut,
  Bell,
} from "lucide-react";
import { ManzivoLogo } from "@/components/ui/brand";
import { Badge } from "@/components/ui/primitives";
import type { UserRole } from "@/lib/auth-crypto";

export interface NavUser {
  id: number;
  email: string;
  role: UserRole;
  full_name: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function AppShell({
  user,
  title,
  subtitle,
  notifications = [],
  children,
}: {
  user: NavUser;
  title?: string;
  subtitle?: string;
  notifications?: Array<{ id: string; text: string; href?: string }>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const studentNav: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: "Career Assessment", href: "/assessment", icon: <ClipboardCheck className="h-4 w-4" /> },
    { label: "Career Recommendations", href: "/careers", icon: <Briefcase className="h-4 w-4" /> },
    { label: "Degree Finder", href: "/degrees", icon: <GraduationCap className="h-4 w-4" /> },
    { label: "Compare Careers", href: "/compare", icon: <Columns3 className="h-4 w-4" /> },
    { label: "Skill Gap Analyzer", href: "/skills", icon: <BarChart3 className="h-4 w-4" /> },
    { label: "Career Roadmap", href: "/roadmap", icon: <MapIcon className="h-4 w-4" /> },
    { label: "AI Career Mentor", href: "/mentor", icon: <Bot className="h-4 w-4" /> },
    { label: "Human Counselling", href: "/counselling", icon: <Users className="h-4 w-4" /> },
    { label: "Career Testing Lab", href: "/testing-lab", icon: <FlaskConical className="h-4 w-4" /> },
    { label: "Opportunity Finder", href: "/opportunities", icon: <Award className="h-4 w-4" /> },
    { label: "My Profile", href: "/profile", icon: <UserCircle className="h-4 w-4" /> },
  ];

  const counsellorNav: NavItem[] = [
    { label: "Counsellor Dashboard", href: "/counsellor", icon: <CalendarClock className="h-4 w-4" /> },
    { label: "Public Counsellor Directory", href: "/counselling", icon: <Users className="h-4 w-4" /> },
    { label: "Careers Reference", href: "/careers", icon: <Briefcase className="h-4 w-4" /> },
    { label: "Degrees Reference", href: "/degrees", icon: <GraduationCap className="h-4 w-4" /> },
    { label: "Account Settings", href: "/profile", icon: <UserCircle className="h-4 w-4" /> },
  ];

  const adminNav: NavItem[] = [
    { label: "Admin Console", href: "/admin", icon: <ShieldCheck className="h-4 w-4" /> },
    { label: "Careers", href: "/careers", icon: <Briefcase className="h-4 w-4" /> },
    { label: "Degree Finder", href: "/degrees", icon: <GraduationCap className="h-4 w-4" /> },
    { label: "Testing Lab", href: "/testing-lab", icon: <FlaskConical className="h-4 w-4" /> },
    { label: "Opportunities", href: "/opportunities", icon: <Award className="h-4 w-4" /> },
    { label: "Counselling Directory", href: "/counselling", icon: <Users className="h-4 w-4" /> },
  ];

  const navItems =
    user.role === "admin"
      ? adminNav
      : user.role === "counsellor"
        ? counsellorNav
        : studentNav;

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100">
        <ManzivoLogo href={user.role === "admin" ? "/admin" : user.role === "counsellor" ? "/counsellor" : "/dashboard"} />
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#F3E8FF] text-[#6D28D9]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-[#111827]"
              }`}
            >
              <span className={active ? "text-[#7C3AED]" : "text-slate-400"}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4 space-y-3">
        <div className="rounded-xl bg-[#F8FAFC] p-3 border border-slate-200/70">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-[#111827]">{user.full_name}</span>
            <Badge tone={user.role === "admin" ? "navy" : user.role === "counsellor" ? "violet" : "neutral"}>
              {user.role}
            </Badge>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-68 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#111827]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                {title && (
                  <h1 className="truncate text-lg sm:text-xl font-bold text-[#111827]">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="truncate text-xs sm:text-sm text-slate-500">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {user.role === "student" && (
                <Link
                  href="/mentor"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#F3E8FF] px-3 py-1.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#E9D5FF] transition-colors"
                >
                  <Bot className="h-3.5 w-3.5" />
                  Ask AI Mentor
                </Link>
              )}

              <div className="relative">
                <button
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#7C3AED] text-[10px] font-bold text-white">
                      {notifications.length}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-40">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Updates
                      </span>
                      <button
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="py-3 text-xs text-slate-500">
                        You&apos;re all caught up. Continue exploring careers or your roadmap!
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {notifications.map((n) => (
                          <li key={n.id} className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
                            {n.href ? (
                              <Link
                                href={n.href}
                                onClick={() => setNotifOpen(false)}
                                className="hover:text-[#7C3AED] font-medium"
                              >
                                {n.text}
                              </Link>
                            ) : (
                              n.text
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
