"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  PlayCircle,
  Users,
  Image as ImageIcon,
  Menu,
  X,
  ChevronLeft,
} from "lucide-react";

const TABS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Classes", href: "/admin/classes", icon: BookOpen },
  { label: "Lessons", href: "/admin/lessons", icon: PlayCircle },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Gallery", href: "/admin/gallery", icon: ImageIcon },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-20 z-30 bg-background/95 backdrop-blur border-b border-border px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 text-sm text-foreground"
          aria-label="Open admin menu"
        >
          <Menu className="w-5 h-5" />
          <span className="font-medium">Admin</span>
        </button>
        <Link href="/dashboard" className="text-xs text-muted-foreground flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" /> Back to app
        </Link>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-background border-r border-border p-5 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <span className="font-serif text-xl">
                <span className="font-devanagari text-primary mr-1.5">सूत्र</span> Admin
              </span>
              <button onClick={() => setOpen(false)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {TABS.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm ${
                    isActive(href)
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto pt-6 border-t border-border">
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
              >
                <ChevronLeft className="w-4 h-4" /> Back to student view
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0">
        <div className="sticky top-24">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground px-3 mb-3">
            Admin
          </p>
          <nav className="flex flex-col gap-1">
            {TABS.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive(href)
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}
