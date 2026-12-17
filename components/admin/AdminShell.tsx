"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ExternalLink,
  FolderKanban,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    name: "Overview",
    href: "/admin/manage/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  { name: "Landing Page", href: "/admin/manage/dashboard/landing", icon: Home },
  { name: "About Section", href: "/admin/manage/dashboard/about", icon: User },
  { name: "Projects", href: "/admin/manage/dashboard/projects", icon: FolderKanban },
  { name: "Contact", href: "/admin/manage/dashboard/contact", icon: Mail },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const isActive = (item: (typeof navItems)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const sidebar = (
    <div className="flex h-full flex-col gap-8 p-5">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/manage/dashboard"
          onClick={() => setOpen(false)}
          className="flex flex-col"
        >
          <span className="font-grandslang text-2xl leading-none text-white">Portfolio</span>
          <span className="mt-1 font-montserrat text-[10px] uppercase tracking-[0.25em] text-neutral-500">
            Admin Dashboard
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-2 text-neutral-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-montserrat text-sm transition-colors",
                active
                  ? "bg-white text-black font-semibold"
                  : "text-neutral-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon size={17} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-4">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-montserrat text-sm text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink size={17} />
          View Portfolio
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 font-montserrat text-sm text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-50"
        >
          {loggingOut ? <Loader2 size={17} className="animate-spin" /> : <LogOut size={17} />}
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-neutral-950 text-white">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-neutral-950/90 px-4 backdrop-blur lg:hidden">
        <Link href="/admin/manage/dashboard" className="flex items-center gap-2">
          <span className="font-grandslang text-xl leading-none">Portfolio</span>
          <span className="font-montserrat text-[9px] uppercase tracking-[0.2em] text-neutral-500">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg border border-white/10 p-2 text-neutral-300 hover:bg-white/10 hover:text-white"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
      </header>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-white/10 bg-black transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebar}
      </aside>

      {/* Content */}
      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
