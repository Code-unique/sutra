"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

export default function PostLikeButton({
  postId,
  initialCount,
  initialLiked = false,
}: {
  postId: string;
  initialCount: number;
  initialLiked?: boolean;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      if (res.status === 401) {
        toast.error("Sign in to like");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setCount(data.count);
      }
    } catch {
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={`btn w-full justify-center ${liked ? "btn-primary" : "btn-outline"}`}
    >
      <Heart className="w-4 h-4" fill={liked ? "currentColor" : "none"} />
      {liked ? "Liked" : "Like"}
      {count > 0 && <span className="ml-1 opacity-80">· {count}</span>}
    </button>
  );
}