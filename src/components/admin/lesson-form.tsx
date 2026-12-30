"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { extractYouTubeId, youtubeThumbnail } from "@/lib/youtube";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import MobileActionBar from "@/components/shared/mobile-action-bar";

type ParentOpt = { _id: string; title: string; kind: string; classId: string; depth: number };

export default function LessonForm({
  initial,
  classes,
  parents,
}: {
  initial?: any;
  classes: { _id: string; title: string }[];
  parents: ParentOpt[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    classId: initial?.classId ?? (classes[0]?._id ?? ""),
    kind: (initial?.kind ?? "lesson") as "module" | "chapter" | "lesson" | "sublesson",
    parentId: initial?.parentId ?? "",
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    youtubeUrl: initial?.youtubeUrl ?? "",
    duration: initial?.duration ?? "",
    content: initial?.content ?? "",
    order: initial?.order ?? 0,
    published: initial?.published ?? true,
    resources: initial?.resources ?? [],
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const previewYt = extractYouTubeId(form.youtubeUrl);
  const parentsForClass = parents.filter((p) => p.classId === form.classId);

  function addResource() {
    setForm({ ...form, resources: [...form.resources, { label: "", url: "" }] });
  }
  function updResource(i: number, patch: Partial<{ label: string; url: string }>) {
    const copy = [...form.resources];
    copy[i] = { ...copy[i], ...patch };
    setForm({ ...form, resources: copy });
  }
  function rmResource(i: number) {
    setForm({ ...form, resources: form.resources.filter((_: any, idx: number) => idx !== i) });
  }

  async function save() {
    setBusy(true); setErr(null);
    try {
      const payload: any = { ...form };
      if (!payload.parentId) delete payload.parentId;
      const res = await fetch(initial ? `/api/lessons/${initial._id}` : "/api/lessons", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success(initial ? "Lesson updated" : "Lesson created");
      router.push("/admin/lessons");
      router.refresh();
    } catch (e: any) { setErr(e.message); toast.error(e.message); }
    finally { setBusy(false); }
  }

  async function del() {
    setBusy(true);
    try {
      const res = await fetch(`/api/lessons/${initial._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Deleted");
      router.push("/admin/lessons");
      router.refresh();
    } catch (e: any) { setErr(e.message); setBusy(false); }
  }

  return (
    <div className="space-y-5 max-w-2xl pb-24 md:pb-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Class</label>
          <select className="input" value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value, parentId: "" })}>
            {classes.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Kind</label>
          <select
            className="input"
            value={form.kind}
            onChange={(e) => setForm({ ...form, kind: e.target.value as any })}
          >
            <option value="module">Module (top level)</option>
            <option value="chapter">Chapter</option>
            <option value="lesson">Lesson (with video)</option>
            <option value="sublesson">Sub-lesson (with video)</option>
          </select>
        </div>
      </div>

      {form.kind !== "module" && (
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Parent</label>
          <select className="input" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
            <option value="">— none —</option>
            {parentsForClass.map((p) => (
              <option key={p._id} value={p._id}>
                {"  ".repeat(p.depth)}[{p.kind}] {p.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Title</label>
        <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>

      {(form.kind === "lesson" || form.kind === "sublesson" || form.youtubeUrl) && (
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">YouTube URL</label>
          <input className="input" value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} placeholder="https://youtube.com/watch?v=..." />
          {previewYt && (
            <div className="mt-3 flex gap-3 items-center">
              <img src={youtubeThumbnail(previewYt)} alt="" className="w-32 h-20 object-cover rounded border border-border" />
              <p className="text-xs text-muted-foreground font-mono">id: {previewYt}</p>
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Description</label>
        <textarea className="input min-h-20" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Duration (min)</label>
          <input className="input" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="12" />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Order</label>
          <input type="number" className="input" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Resources</label>
        <div className="space-y-2">
          {form.resources.map((r: any, i: number) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                className="input flex-1"
                placeholder="Label"
                value={r.label}
                onChange={(e) => updResource(i, { label: e.target.value })}
              />
              <input
                className="input flex-1"
                placeholder="URL"
                value={r.url}
                onChange={(e) => updResource(i, { url: e.target.value })}
              />
              <button type="button" onClick={() => rmResource(i)} className="p-2 text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={addResource} className="btn btn-outline text-xs">
            <Plus className="w-3 h-3" /> Add resource
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
        Published
      </label>

      {err && <p className="text-sm text-red-600">{err}</p>}

      <MobileActionBar>
        <button onClick={save} disabled={busy} className="btn btn-primary flex-1 md:flex-none justify-center">
          {busy ? "Saving…" : initial ? "Update" : "Create"}
        </button>
        {initial && (
          <ConfirmDialog
            title="Delete this item?"
            description="All children below it will also be deleted."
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