import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner";
import SiteChrome from "@/components/layout/site-chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sutra Design Academy — Crafted in Nepal",
  description: "A modern fashion institute in Bhaktapur. Learn design, stitch, and craft — the Sutra way.",
  openGraph: {
    title: "Sutra Design Academy",
    description: "Crafted in Nepal, designed for the world.",
    locale: "en_NP",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="min-h-screen flex flex-col w-full overflow-x-hidden">
          <SiteChrome>{children}</SiteChrome>
          <Toaster position="top-center" richColors />
        </body>
      </html>
    </ClerkProvider>
  );
}