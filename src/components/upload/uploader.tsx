"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, X, Loader2 } from "lucide-react";
import { compressImage } from "@/lib/image-compress";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";

export default function Uploader() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [classId, setClassId] = useState("");
  const [classes, setClasses] = useState<{ _id: string; title: string }[]>([]);
  const [busy, setBusy] = useState<"compress" | "upload" | "save" | null>(null);
  const [stage, setStage] = useState<string>("");
  const [err, setErr] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    fetch("/api/classes")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.classes)) {
          setClasses(d.classes.map((c: any) => ({ _id: String(c._id), title: c.title })));
        }
      })
      .catch(() => {});
  }, []);

  function reset() {
    setPreview(null);
    setFile(null);
    setCaption("");
    setClassId("");
    setStage("");
    setErr(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function pickFile(f: File) {
    setErr(null);
    if (!f.type.startsWith("image/")) {
      setErr("Please pick an image file");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSubmit() {
    if (!file) return;
    setErr(null);
    try {
      setBusy("compress");
      setStage("Compressing image…");
      const compressed = await compressImage(file);
      setStage(`Compressed (${Math.round(compressed.bytes / 1024)} KB)`);

      setBusy("upload");
      setStage("Uploading to Cloudinary…");
      const uploaded = await uploadToCloudinary(compressed.file);

      setBusy("save");
      setStage("Saving your post…");
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: uploaded.secure_url,
          publicId: uploaded.public_id,
          width: compressed.width,
          height: compressed.height,
          bytes: compressed.bytes,
          caption,
          classId: classId || undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Save failed");
      }

      toast.success("Post submitted — waiting for approval");
      reset();
      router.push("/profile");
      router.refresh();
    } catch (e: any) {
      setErr(e.message || "Something went wrong");
      toast.error(e.message || "Failed");
    } finally {
      setBusy(null);
      setStage("");
    }
  }

  return (
    <div className="space-y-5">
      <div
        onClick={() => !busy && fileRef.current?.click()}
        className={`cursor-pointer border-2 border-dashed border-border rounded-xl p-6 text-center transition-colors hover:border-primary ${
          preview ? "p-3" : ""
        }`}
      >
        {preview ? (
          <div className="relative inline-block">
            <img
              src={preview}
              alt="Preview"
              className="max-h-80 rounded-lg object-contain"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                reset();
              }}
              className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center shadow"
              aria-label="Remove"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="py-8">
            <ImagePlus className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground">Tap to pick a photo</p>
            <p className="text-xs text-muted-foreground mt-1">
              JPG, PNG, WebP · up to 10 MB · auto-compressed before upload
            </p>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) pickFile(f);
          }}
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
          Caption (optional)
        </label>
        <textarea
          className="input min-h-20"
          maxLength={280}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Describe your work…"
        />
        <p className="text-[10px] text-muted-foreground mt-1">{caption.length}/280</p>
      </div>

      {classes.length > 0 && (
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">
            Tag a class (optional)
          </label>
          <select
            className="input"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
          >
            <option value="">— None —</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {stage && (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> {stage}
        </div>
      )}

      {err && <p className="text-sm text-red-600">{err}</p>}

      <button
        disabled={!file || !!busy}
        onClick={handleSubmit}
        className="btn btn-primary w-full justify-center"
      >
        {busy === "compress"
          ? "Compressing…"
          : busy === "upload"
          ? "Uploading…"
          : busy === "save"
          ? "Saving…"
          : "Submit for approval"}
      </button>

      <p className="text-xs text-muted-foreground text-center">
        Your photo is compressed on your device to ~150KB before uploading — low storage, fast upload.
      </p>
    </div>
  );
}