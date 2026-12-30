"use client";

import { useMemo, useState } from "react";
import GalleryGrid from "@/components/gallery/gallery-grid";
import GalleryFilters, { type FilterClass } from "@/components/gallery/gallery-filters";
import type { PostCardData } from "@/components/gallery/post-card";

type Post = PostCardData & { classId?: string | null };

export default function GalleryClient({
  posts,
  classes,
}: {
  posts: Post[];
  classes: FilterClass[];
}) {
  const [query, setQuery] = useState("");
  const [classId, setClassId] = useState("");

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (classId && p.classId !== classId) return false;
      if (query) {
        const q = query.toLowerCase();
        const inCaption = (p.caption || "").toLowerCase().includes(q);
        const inAuthor = p.author.name.toLowerCase().includes(q);
        if (!inCaption && !inAuthor) return false;
      }
      return true;
    });
  }, [posts, query, classId]);

  return (
    <>
      <GalleryFilters
        classes={classes}
        onFilterChange={({ query, classId }) => {
          setQuery(query);
          setClassId(classId);
        }}
      />
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-10">No matches.</p>
      ) : (
        <GalleryGrid posts={filtered} />
      )}
    </>
  );
}