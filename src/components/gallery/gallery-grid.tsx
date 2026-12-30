"use client";

import { motion } from "framer-motion";
import PostCard, { type PostCardData } from "@/components/gallery/post-card";

export default function GalleryGrid({
  posts,
  compact = false,
}: {
  posts: PostCardData[];
  compact?: boolean;
}) {
  if (!posts.length) {
    return (
      <p className="text-sm text-muted-foreground text-center py-10">
        No posts yet.
      </p>
    );
  }

  return (
    <div
      className={`columns-2 ${
        compact ? "md:columns-4" : "md:columns-3 lg:columns-4"
      } gap-3 md:gap-4 space-y-3 md:space-y-4`}
    >
      {posts.map((post, i) => (
        <motion.div
          key={post._id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: Math.min(i * 0.04, 0.4) }}
          className="break-inside-avoid"
        >
          <PostCard post={post} compact={compact} />
        </motion.div>
      ))}
    </div>
  );
}