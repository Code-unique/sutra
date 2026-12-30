import { Suspense } from "react";
import Hero from "@/components/home/hero";
import PhilosophySection from "@/components/home/philosophy-section";
import PostsPreview from "@/components/home/posts-preview";
import VisitSection from "@/components/home/visit-section";

export default function Home() {
  return (
    <>
      <Hero />
      <PhilosophySection />
      <Suspense fallback={null}>
        <PostsPreview />
      </Suspense>
      <VisitSection />
    </>
  );
}