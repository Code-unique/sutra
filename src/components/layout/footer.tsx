"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Footer() {
  // Avoid unstable Date during prerender: compute year on the client only
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-foreground text-background py-16">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6">
            <div className="flex items-baseline gap-2 mb-4">
              <span className="font-devanagari text-secondary text-xl">सूत्र</span>
              <span className="font-serif text-3xl">Sutra</span>
            </div>
            <p className="text-background/60 text-sm leading-relaxed max-w-sm">
              A modern fashion institute in Bhaktapur. Where heritage meets
              modern design — one thread at a time.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-widest text-background/40 mb-4">Explore</p>
            <ul className="space-y-3 text-sm text-background/70">
              <li><Link href="#programs" className="hover:text-secondary">Programs</Link></li>
              <li><Link href="#studio" className="hover:text-secondary">Studio</Link></li>
              <li><Link href="#visit" className="hover:text-secondary">Visit</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-widest text-background/40 mb-4">Contact</p>
            <ul className="space-y-3 text-sm text-background/70">
              <li>Ghalate, Bhaktapur</li>
              <li>Merina Giri</li>
              <li>9804304000</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-background/10 flex flex-col md:flex-row items-center justify-between text-xs text-background/40 gap-3">
          <p>&copy; {year ?? 2026} Sutra Design Academy</p>
          <p>Crafted in Nepal.</p>
        </div>
      </div>
    </footer>
  );
}