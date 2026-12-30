"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import MobileActionBar from "@/components/shared/mobile-action-bar";

const LEVELS = ["foundation", "craft", "heritage", "advanced"] as const;

export default function ClassForm({ initial }: { initial?: any }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    shortDescription: initial?.shortDescription ?? "",
    level: initial?.level ?? "foundation",
    duration: initial?.duration ?? "",
    coverImage: initial?.coverImage ?? "",
    instructor: initial?.instructor ?? "Merina Giri",
    active: initial?.active ?? true,
    order: initial?.order ?? 0,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setBusy(true); setErr(null);
    try {
      const res = await fetch(initial ? `/api/classes/${initial._id}` : "/api/classes", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success(initial ? "Class updated" : "Class created");
      router.push("/admin/classes");
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    setBusy(true);
    try {
      const res = await fetch(`/api/classes/${initial._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Class deleted");
      router.push("/admin/classes");
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 max-w-2xl pb-24 md:pb-0">
      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Title</label>
        <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Level</label>
          <select className="input" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Duration</label>
          <input className="input" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="3 months · Foundation" />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Short description</label>
        <input className="input" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Full description</label>
        <textarea className="input min-h-32" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Cover image URL</label>
        <input className="input" value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="https://images.unsplash.com/..." />
        {form.coverImage && (
          <img src={form.coverImage} alt="" className="mt-3 h-32 rounded-lg border border-border object-cover" />
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Instructor</label>
          <input className="input" value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Order</label>
          <input type="number" className="input" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
        Active — visible to students
      </label>

      {err && <p className="text-sm text-red-600">{err}</p>}

      <MobileActionBar>
        <button onClick={save} disabled={busy} className="btn btn-primary flex-1 md:flex-none justify-center">
          {busy ? "Saving…" : initial ? "Update class" : "Create class"}
        </button>
        {initial && (
          <ConfirmDialog
            title="Delete this class?"
            description="Lessons inside will remain orphaned but inaccessible."
            confirmLabel="Delete"
            danger
            onConfirm={del}
            trigger={
              <button type="button" className="btn btn-outline text-red-600 border-red-200 flex-1 md:flex-none justify-center">
                Delete
              </button>
            }
          />
        )}
      </MobileActionBar>
    </div>
  );
}