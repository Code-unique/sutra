"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { cloudinaryThumb } from "@/lib/cloudinary-url";

export type PostCardData = {
  _id: string;
  imageUrl: string;
  caption?: string;
  likes?: number;
  liked?: boolean;
  author: { name: string; avatar?: string };
  createdAt: string | Date;
};

function timeAgo(d: string | Date): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const sec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return date.toLocaleDateString();
}

export default function PostCard({
  post,
  compact = false,
}: {
  post: PostCardData;
  compact?: boolean;
}) {
  const [liked, setLiked] = useState(Boolean(post.liked));
  const [count, setCount] = useState(post.likes ?? 0);
  const [busy, setBusy] = useState(false);

  async function toggleLike(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post._id}/like`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setCount(data.count);
      }
    } catch {}
    finally { setBusy(false); }
  }

  return (
    <Link href={`/gallery/${post._id}`} className="block group">
      <div className="relative overflow-hidden rounded-sm bg-muted">
        <img
          src={cloudinaryThumb(post.imageUrl, 600)}
          alt={post.caption || `Work by ${post.author.name}`}
          className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <button
          type="button"
          onClick={toggleLike}
          className={`absolute top-2 right-2 p-1.5 rounded-full bg-background/90 backdrop-blur transition-colors ${
            liked ? "text-primary" : "text-foreground/70 hover:text-primary"
          }`}
          aria-label={liked ? "Unlike" : "Like"}
        >
          <Heart
            className="w-4 h-4"
            fill={liked ? "currentColor" : "none"}
          />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2 px-1">
        {post.author.avatar ? (
          <img
            src={post.author.avatar}
            alt=""
            className="w-5 h-5 rounded-full object-cover shrink-0"
          />
        ) : (
          <div className="w-5 h-5 rounded-full bg-muted shrink-0" />
        )}
        <span className="text-xs font-medium text-foreground/80 truncate">
          {post.author.name}
        </span>
        <span className="text-[10px] text-muted-foreground ml-auto whitespace-nowrap flex items-center gap-1">
          {count > 0 && (
            <>
              <Heart className="w-3 h-3" fill="currentColor" /> {count}
            </>
          )}
        </span>
      </div>
      {post.caption && !compact && (
        <p className="text-xs text-muted-foreground mt-1 px-1 line-clamp-2">{post.caption}</p>
      )}
      {post.caption && compact && (
        <p className="text-[10px] text-muted-foreground mt-1 px-1 line-clamp-1">{post.caption}</p>
      )}
    </Link>
  );
}