"use client";

import { motion } from "framer-motion";
import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";

const MAP_QUERY = encodeURIComponent("Sutra Design Academy, Ghalate, Bhaktapur, Nepal");
const MAP_EMBED = `https://www.google.com/maps?q=${MAP_QUERY}&output=embed`;
const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;

export default function VisitSection() {
  return (
    <section id="visit" className="py-24 md:py-32 bg-background border-t border-border/50">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">
          {/* Left — text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-10 bg-primary" />
              <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Visit
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-7xl tracking-tight text-foreground leading-[0.95]">
              Come to the
              <br />
              <span className="italic text-primary">studio.</span>
            </h2>

            <div className="mt-10 space-y-7">
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                    Address
                  </p>
                  <p className="font-serif text-lg text-foreground leading-snug">
                    Sutra Design Academy
                    <br />
                    Ghalate, Bhaktapur
                    <br />
                    <span className="text-muted-foreground text-sm">Near Suryabinayak</span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                    Contact
                  </p>
                  <p className="font-serif text-lg text-foreground leading-snug">
                    Merina Giri
                    <br />
                    <a href="tel:9804304000" className="hover:text-primary transition-colors">
                      9804304000
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-primary shrink-0 mt-1" />
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                    Hours
                  </p>
                  <p className="font-serif text-lg text-foreground leading-snug">
                    Sun — Fri · 9:00 — 17:00
                    <br />
                    <span className="text-muted-foreground text-sm">Saturday closed</span>
                  </p>
                </div>
              </div>
            </div>

            <a
              href={MAP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-10 inline-flex"
            >
              Get directions <ExternalLink className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Right — real map embed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="relative"
          >
            <div className="rounded-xl overflow-hidden border border-border shadow-sm">
              <div className="aspect-[4/5] md:aspect-[4/4.5] bg-muted relative">
                <iframe
                  src={MAP_EMBED}
                  title="Sutra Design Academy location"
                  className="absolute inset-0 w-full h-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{ border: 0 }}
                  allowFullScreen
                />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-3 text-center">
              Ghalate, Bhaktapur · opens in Google Maps
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}