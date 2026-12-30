"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function RequestEnrollButton({ classId }: { classId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="w-full md:w-auto">
      <button
        className="btn btn-primary w-full justify-center"
        disabled={busy}
        onClick={async () => {
          setBusy(true); setErr(null);
          try {
            const res = await fetch("/api/enroll", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ classId }),
            });
            if (!res.ok) {
              const d = await res.json().catch(() => ({}));
              throw new Error(d.error || "Failed");
            }
            toast.success("Request sent — waiting for approval");
            router.refresh();
          } catch (e: any) {
            setErr(e.message);
            toast.error(e.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Requesting…" : "Request enrollment →"}
      </button>
      {err && <p className="text-xs text-red-600 mt-1">{err}</p>}
    </div>
  );
}