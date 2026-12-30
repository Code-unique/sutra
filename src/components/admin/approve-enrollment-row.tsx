"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ApproveEnrollmentRow({
  enrollmentId,
  user,
  cls,
  requestedAt,
}: {
  enrollmentId: string;
  user: { firstName?: string; lastName?: string; email: string; avatar?: string };
  cls: { title: string; slug: string };
  requestedAt: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "approve" | "reject">(null);

  async function act(action: "approve" | "reject") {
    setBusy(action);
    try {
      await fetch(`/api/enroll/${enrollmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid grid-cols-12 items-center gap-4 py-4 border-b border-border">
      <div className="col-span-1">
        {user.avatar ? (
          <img src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
        ) : (
          <div className="w-9 h-9 rounded-full bg-muted" />
        )}
      </div>
      <div className="col-span-5">
        <p className="font-medium text-foreground">
          {[user.firstName, user.lastName].filter(Boolean).join(" ") || "Unnamed"}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
      </div>
      <div className="col-span-3 text-sm text-foreground">
        wants to join <strong>{cls.title}</strong>
        <p className="text-xs text-muted-foreground mt-0.5">{requestedAt}</p>
      </div>
      <div className="col-span-3 flex justify-end gap-2">
        <button
          onClick={() => act("approve")}
          disabled={!!busy}
          className="btn btn-primary text-xs"
        >
          {busy === "approve" ? "Approving…" : "Approve"}
        </button>
        <button
          onClick={() => act("reject")}
          disabled={!!busy}
          className="btn btn-outline text-xs"
        >
          {busy === "reject" ? "Rejecting…" : "Reject"}
        </button>
      </div>
    </div>
  );
}