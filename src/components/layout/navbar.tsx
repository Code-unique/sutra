"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SignInButton, UserButton, useAuth, useUser } from "@clerk/nextjs";

const PUBLIC_LINKS = [
  { name: "Programs", href: "/classes" },
  { name: "Studio", href: "/gallery" },
  { name: "Visit", href: "/#visit" },
];

const APP_PATHS = ["/dashboard", "/learn", "/admin", "/profile", "/upload"];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const pathname = usePathname();

  const isAdmin = (user?.publicMetadata?.role as string) === "admin";
  const inApp = APP_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/60">
        <div className="container mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
          <Link href="/" className="flex items-baseline gap-1.5">
            <span className="font-devanagari text-primary text-lg md:text-xl">सूत्र</span>
            <span className="font-serif text-xl md:text-2xl tracking-tight text-foreground">Sutra</span>
          </Link>

          {/* Desktop public links */}
          {!inApp && (
            <nav className="hidden md:flex items-center gap-8">
              {PUBLIC_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm tracking-wide transition-colors ${
                    pathname === link.href ? "text-primary" : "text-foreground/70 hover:text-primary"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          )}

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="text-xs uppercase tracking-widest border border-primary/30 text-primary px-3 py-1.5 rounded-full hover:bg-primary/5 transition-colors"
              >
                Admin
              </Link>
            )}
            {!isSignedIn ? (
              <SignInButton mode="modal">
                <button className="text-sm border border-foreground text-foreground px-5 py-2 rounded-full hover:bg-foreground hover:text-background transition-colors">
                  Student Login
                </button>
              </SignInButton>
            ) : (
              <>
                {!inApp && (
                  <Link href="/dashboard" className="text-sm text-foreground/70 hover:text-primary">
                    Dashboard
                  </Link>
                )}
                <UserButton />
              </>
            )}
          </div>

          {/* Mobile: avatar/login + hamburger (public pages only for hamburger) */}
          <div className="flex md:hidden items-center gap-2">
            {isSignedIn ? (
              <UserButton />
            ) : (
              <SignInButton mode="modal">
                <button className="text-xs border border-foreground text-foreground px-3 py-1.5 rounded-full">
                  Login
                </button>
              </SignInButton>
            )}
            {!inApp && (
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="p-2 text-foreground"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile drawer — rendered OUTSIDE header, top-level fixed */}
      {mobileOpen && !inApp && (
        <div className="md:hidden fixed inset-0 z-[100] bg-background flex flex-col">
          <div className="flex items-center justify-between h-16 px-4 border-b border-border shrink-0">
            <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-baseline gap-1.5">
              <span className="font-devanagari text-primary text-lg">सूत्र</span>
              <span className="font-serif text-xl text-foreground">Sutra</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-2 -mr-2 text-foreground"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-6 py-6">
            <div className="flex flex-col gap-5">
              {PUBLIC_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-3xl font-serif text-foreground hover:text-primary"
                >
                  {link.name}
                </Link>
              ))}

              {isSignedIn && (
                <>
                  <div className="h-px bg-border my-3" />
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="text-2xl font-serif text-foreground hover:text-primary"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/learn"
                    onClick={() => setMobileOpen(false)}
                    className="text-2xl font-serif text-foreground hover:text-primary"
                  >
                    My lessons
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="text-2xl font-serif text-primary"
                    >
                      Admin panel
                    </Link>
                  )}
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}