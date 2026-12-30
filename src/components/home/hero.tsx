"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="pt-28 md:pt-36 pb-16 md:pb-24 bg-background">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-end">
          {/* Left — type */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="md:col-span-7 lg:col-span-6"
          >
            <div className="flex items-center gap-3 mb-6 md:mb-8">
              <div className="h-px w-10 bg-primary" />
              <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Bhaktapur · Est. 2024
              </span>
            </div>

            <h1 className="font-serif text-[2.5rem] sm:text-[3.25rem] md:text-[4.5rem] lg:text-[5rem] leading-[0.98] tracking-[-0.02em] text-foreground">
              Fashion, taught
              <br />
              by the <span className="italic text-primary">thread.</span>
            </h1>

            <p className="mt-6 md:mt-8 text-muted-foreground max-w-md leading-relaxed text-sm md:text-base">
              A studio in Bhaktapur for learning design, pattern, and craft —
              the old way, with a modern eye.
            </p>

            <div className="mt-8 md:mt-10 flex flex-wrap items-center gap-6">
              <Link
                href="/classes"
                className="group inline-flex items-center gap-2 text-foreground font-medium border-b border-foreground pb-1 hover:text-primary hover:border-primary transition-colors"
              >
                Browse programs
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
              <Link
                href="/gallery"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Student work →
              </Link>
            </div>
          </motion.div>

          {/* Right — atelier image */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="md:col-span-5 lg:col-span-6 md:pl-8"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-muted">
              <img
                src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1200&auto=format&fit=crop"
                alt="Fabric and design work"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-3 text-[10px] md:text-xs text-muted-foreground tracking-widest uppercase">
              <span className="font-devanagari text-primary normal-case tracking-normal text-sm mr-2">
                सूत्र
              </span>
              Thread. Craft. Story.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}