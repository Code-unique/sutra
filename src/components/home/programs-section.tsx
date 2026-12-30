"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const programs = [
  {
    no: "01",
    title: "Fashion Design",
    tag: "3 months · Foundation",
    description: "Concept, silhouette, drape. Where an idea becomes wearable.",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=600&auto=format&fit=crop",
  },
  {
    no: "02",
    title: "Tailoring & Stitching",
    tag: "6 months · Craft",
    description: "Precision construction, machine mastery, perfect fit.",
    image: "https://images.unsplash.com/photo-1528579656020-5e765b71b164?q=80&w=600&auto=format&fit=crop",
  },
  {
    no: "03",
    title: "Textile & Craft",
    tag: "4 months · Heritage",
    description: "Dhaka, handloom, embroidery — traditions, renewed.",
    image: "https://images.unsplash.com/photo-1605289355680-75fb41239154?q=80&w=600&auto=format&fit=crop",
  },
];

export default function ProgramsSection() {
  return (
    <section id="programs" className="py-24 md:py-32 bg-background border-t border-border/50">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="flex items-end justify-between mb-16 gap-8">
          <h2 className="font-serif text-4xl md:text-6xl tracking-tight text-foreground max-w-2xl">
            Programs.
          </h2>
          <p className="hidden md:block text-sm text-muted-foreground max-w-xs">
            Three intensive paths. Each taught hands-on, in small batches,
            inside a working studio.
          </p>
        </div>

        <div className="border-t border-border">
          {programs.map((program, i) => (
            <motion.div
              key={program.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              <Link
                href="#"
                className="group grid grid-cols-12 items-center gap-6 py-8 border-b border-border hover:bg-muted/40 transition-colors px-2 -mx-2"
              >
                <div className="col-span-1 text-sm text-muted-foreground font-mono">
                  {program.no}
                </div>
                <div className="col-span-11 md:col-span-4">
                  <h3 className="font-serif text-2xl md:text-4xl text-foreground group-hover:text-primary transition-colors">
                    {program.title}
                  </h3>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground mt-2">
                    {program.tag}
                  </p>
                </div>
                <p className="hidden md:block col-span-5 text-sm text-muted-foreground leading-relaxed">
                  {program.description}
                </p>
                <div className="hidden md:flex col-span-2 justify-end items-center gap-4">
                  <div className="w-16 h-20 overflow-hidden rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    <img src={program.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}