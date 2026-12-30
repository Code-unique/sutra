"use client";

import { motion } from "framer-motion";

export default function PhilosophySection() {
  return (
    <section className="py-24 md:py-36 bg-background border-t border-border/50">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="font-serif text-2xl sm:text-3xl md:text-5xl lg:text-6xl leading-[1.15] tracking-tight text-foreground"
        >
          The future of Nepali fashion lives in the{" "}
          <span className="relative inline-block">
            <span className="italic text-primary">thread</span>
            <span className="absolute left-0 right-0 -bottom-1 h-px bg-primary" />
          </span>{" "}
          — not in the trend.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mt-10 md:mt-12 flex items-center gap-4 text-sm text-muted-foreground"
        >
          <div className="h-px w-12 md:w-16 bg-border" />
          <span>Merina Giri, Founder</span>
        </motion.div>
      </div>
    </section>
  );
}