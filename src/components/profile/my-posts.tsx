"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Clock, Check, X, Pencil } from "lucide-react";
import { cloudinaryThumb } from "@/lib/cloudinary-url";

type Post = {
  _id: string;
  imageUrl: string;
  caption: string;
  status: string;
  createdAt: string | Date;
};

export default function MyPosts({ posts }: { posts: Post[] }) {
  if (!posts.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No posts yet.{" "}
        <a href="/upload" className="text-primary hover:underline">Share your first one →</a>
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {posts.map((p) => (
        <PostCard key={p._id} post={p} />
      ))}
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState(post.caption);

  async function del() {
    if (!confirm("Delete this post?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Deleted");
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveCaption() {
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast.success("Caption updated");
      setEditing(false);
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  const badge =
    post.status === "approved" ? (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-800">
        <Check className="w-3 h-3" /> Approved
      </span>
    ) : post.status === "rejected" ? (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-800">
        <X className="w-3 h-3" /> Rejected
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
        <Clock className="w-3 h-3" /> Pending
      </span>
    );

  return (
    <div className="card overflow-hidden group">
      <div className="aspect-square bg-muted overflow-hidden">
        <img
          src={cloudinaryThumb(post.imageUrl, 400)}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          {badge}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setEditing(!editing)}
              disabled={busy}
              className="p-1.5 text-muted-foreground hover:text-primary"
              aria-label="Edit caption"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={del}
              disabled={busy}
              className="p-1.5 text-muted-foreground hover:text-red-600"
              aria-label="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {editing ? (
          <div className="space-y-2">
            <textarea
              className="input text-xs min-h-16"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={280}
            />
            <div className="flex gap-2">
              <button
                onClick={saveCaption}
                disabled={busy}
                className="btn btn-primary text-xs flex-1 justify-center"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setCaption(post.caption);
                  setEditing(false);
                }}
                className="btn btn-outline text-xs flex-1 justify-center"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          post.caption && (
            <p className="text-xs text-muted-foreground line-clamp-2">{post.caption}</p>
          )
        )}
      </div>
    </div>
  );
}