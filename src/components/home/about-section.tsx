"use client";

import { motion } from "framer-motion";

export default function AboutSection() {
  return (
    <section id="about" className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
          >
            <div className="relative aspect-[4/5] rounded-t-full overflow-hidden border border-border">
              <img
                src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1000&auto=format&fit=crop"
                alt="Textiles hanging in a studio"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <p className="font-devanagari text-secondary text-lg mb-4">हाम्रो बारेमा</p>
            <h2 className="font-serif text-4xl md:text-5xl mb-6 text-foreground">
              Where heritage meets<br /> modern design.
            </h2>
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <p>
                Sutra means thread — the element that binds fabric, culture, and people together. 
                We believe the future of Nepali fashion lies in honoring our roots while embracing global silhouettes.
              </p>
              <p>
                Located in Bhaktapur, just steps away from generations of craftsmen, our academy 
                teaches you not just how to design, but how to weave your own story into every stitch.
              </p>
            </div>
            <div className="mt-10 flex gap-12 border-t border-border pt-8">
              <div>
                <p className="text-3xl font-serif text-primary">3</p>
                <p className="text-sm text-muted-foreground mt-1">Core Disciplines</p>
              </div>
              <div>
                <p className="text-3xl font-serif text-primary">100%</p>
                <p className="text-sm text-muted-foreground mt-1">Hands-on Learning</p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}