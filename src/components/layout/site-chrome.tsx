"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./navbar";
import Footer from "./footer";
import AppBottomNav from "./app-bottom-nav";

const APP_ROUTES = ["/dashboard", "/learn", "/profile", "/upload"];
const HIDE_BOTTOM_NAV = ["/admin", "/learn/"];

function ChromeInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isApp =
    APP_ROUTES.some((p) => pathname.startsWith(p)) || pathname.startsWith("/admin");
  const showBottomNav =
    APP_ROUTES.some((p) => pathname.startsWith(p)) &&
    !HIDE_BOTTOM_NAV.some((p) => pathname.startsWith(p));

  return (
    <>
      <Navbar />
      <main
        className={`flex-1 min-w-0 w-full ${showBottomNav ? "pb-20 md:pb-0" : ""}`}
      >
        {children}
      </main>
      {!isApp && <Footer />}
      {showBottomNav && <AppBottomNav />}
    </>
  );
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <ChromeInner>{children}</ChromeInner>
    </Suspense>
  );
}