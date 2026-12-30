"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, X, Trash2, Clock, ImageIcon, CheckCheck } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import { cloudinaryThumb } from "@/lib/cloudinary-url";

type Row = {
  _id: string;
  imageUrl: string;
  caption: string;
  status: string;
  createdAt: string | Date;
  author: { name: string; avatar: string };
};

export default function GalleryModeration({
  pending,
  recent,
}: {
  pending: Row[];
  recent: Row[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"pending" | "recent">(
    pending.length > 0 ? "pending" : "recent"
  );
  const [bulkBusy, setBulkBusy] = useState(false);

  async function approveAll() {
    if (!pending.length) return;
    if (!confirm(`Approve all ${pending.length} pending posts?`)) return;
    setBulkBusy(true);
    try {
      await Promise.all(
        pending.map((p) =>
          fetch(`/api/posts/${p._id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "approve" }),
          })
        )
      );
      toast.success(`Approved ${pending.length} posts`);
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBulkBusy(false);
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 border-b border-border mb-6 overflow-x-auto">
        <button
          onClick={() => setTab("pending")}
          className={`px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
            tab === "pending"
              ? "border-primary text-primary font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Clock className="w-4 h-4 inline mr-1.5 -mt-0.5" />
          Pending
          {pending.length > 0 && (
            <span className="ml-2 bg-amber-100 text-amber-800 text-[10px] rounded-full px-1.5 py-0.5">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("recent")}
          className={`px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
            tab === "recent"
              ? "border-primary text-primary font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Recent
        </button>

        {tab === "pending" && pending.length > 1 && (
          <button
            onClick={approveAll}
            disabled={bulkBusy}
            className="btn btn-primary text-xs ml-auto my-2"
          >
            <CheckCheck className="w-4 h-4" /> {bulkBusy ? "…" : `Approve all (${pending.length})`}
          </button>
        )}
      </div>

      {tab === "pending" ? (
        pending.length === 0 ? (
          <EmptyState icon={ImageIcon} title="Nothing pending" description="New posts will appear here for approval." />
        ) : (
          <div className="space-y-4">
            {pending.map((p) => (
              <PendingCard key={p._id} row={p} />
            ))}
          </div>
        )
      ) : recent.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No history yet" />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {recent.map((p) => (
            <RecentCard key={p._id} row={p} />
          ))}
        </div>
      )}
    </>
  );
}

function PendingCard({ row }: { row: Row }) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "approve" | "reject" | "delete">(null);

  async function act(action: "approve" | "reject" | "delete") {
    setBusy(action);
    try {
      if (action === "delete") {
        const res = await fetch(`/api/posts/${row._id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        toast.success("Deleted");
      } else {
        const res = await fetch(`/api/posts/${row._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (!res.ok) throw new Error("Failed");
        toast.success(action === "approve" ? "Approved" : "Rejected");
      }
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="card p-4 flex flex-col sm:flex-row gap-4">
      <img
        src={cloudinaryThumb(row.imageUrl, 400)}
        alt=""
        className="w-full sm:w-40 h-40 sm:h-32 object-cover rounded-lg shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          {row.author.avatar ? (
            <img src={row.author.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-muted" />
          )}
          <p className="text-sm font-medium text-foreground truncate">{row.author.name}</p>
        </div>
        {row.caption && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-3">{row.caption}</p>
        )}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => act("approve")}
            disabled={!!busy}
            className="btn btn-primary text-xs flex-1 justify-center"
          >
            <Check className="w-4 h-4" /> {busy === "approve" ? "…" : "Approve"}
          </button>
          <button
            onClick={() => act("reject")}
            disabled={!!busy}
            className="btn btn-outline text-xs flex-1 justify-center"
          >
            <X className="w-4 h-4" /> {busy === "reject" ? "…" : "Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

function RecentCard({ row }: { row: Row }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function del() {
    if (!confirm("Delete this post?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${row._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Deleted");
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card overflow-hidden group">
      <div className="aspect-square bg-muted overflow-hidden">
        <img src={cloudinaryThumb(row.imageUrl, 400)} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="p-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground truncate">{row.author.name}</p>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full ${
              row.status === "approved"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {row.status}
          </span>
        </div>
        <button
          onClick={del}
          disabled={busy}
          className="p-2 text-muted-foreground hover:text-red-600"
          aria-label="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}