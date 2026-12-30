"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, Play } from "lucide-react";

export default function YouTubePlayer({
  youtubeId,
  lessonId,
  classId,
  alreadyCompleted,
}: {
  youtubeId: string;
  lessonId?: string;
  classId?: string;
  alreadyCompleted?: boolean;
}) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [completed, setCompleted] = useState(Boolean(alreadyCompleted));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    function measure() {
      const el = wrapRef.current;
      if (!el) return;
      const w = Math.max(Math.round(el.clientWidth), 200);
      const h = Math.round((w * 9) / 16);
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    }
    const r1 = requestAnimationFrame(() => {
      const r2 = requestAnimationFrame(() => measure());
      return () => cancelAnimationFrame(r2);
    });
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    return () => {
      cancelAnimationFrame(r1);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, []);

  useEffect(() => {
    if (!playing || completed) return;
    const t = setTimeout(() => { markWatched(); }, 15000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, completed]);

  async function markWatched() {
    if (completed || saving) return;
    if (!lessonId || !classId) return;
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, classId }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Could not save progress");
      }
      setCompleted(true);
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  const thumbUrl = `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;

  // ⭐ YouTube player URL with explicit width & height query params
  //    — this tells YouTube's backend what size to render its player at
  const embedUrl =
    `https://www.youtube.com/embed/${youtubeId}` +
    `?width=${box.w || 640}&height=${box.h || 360}` +
    `&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&controls=1&fs=1` +
    `&autoplay=1&mute=1&enablejsapi=1` +
    `&origin=${encodeURIComponent(
      typeof window !== "undefined" ? window.location.origin : ""
    )}`;

  return (
    <div className="w-full">
      <div ref={wrapRef} className="w-full">
        <div
          style={{
            position: "relative",
            width: box.w ? `${box.w}px` : "100%",
            height: box.h ? `${box.h}px` : "auto",
            aspectRatio: box.w === 0 ? "16 / 9" : undefined,
            background: "#000",
            borderRadius: 8,
            overflow: "hidden",
            margin: "0 auto",
            maxWidth: "100%",
          }}
        >
          {!playing && (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="absolute inset-0 w-full h-full group"
              aria-label="Play video"
            >
              <img
                src={thumbUrl}
                alt=""
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
                }}
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/95 flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform">
                  <Play className="w-7 h-7 md:w-8 md:h-8 text-primary ml-1" fill="currentColor" />
                </div>
              </div>
            </button>
          )}
          {playing && (
            <iframe
              key={`${youtubeId}-${box.w}x${box.h}`}
              src={embedUrl}
              title="Lesson video"
              width={box.w || 640}
              height={box.h || 360}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                border: 0,
                display: "block",
              }}
            />
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
        <button
          onClick={markWatched}
          disabled={completed || saving}
          className={`inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full border transition-colors ${
            completed
              ? "border-green-600 text-green-700 bg-green-50 cursor-default"
              : "border-border hover:border-primary hover:text-primary"
          }`}
        >
          {completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
          {completed ? "Completed" : saving ? "Saving…" : "Mark as watched"}
        </button>
        {completed && (
          <span className="text-xs text-muted-foreground">
            You can rewatch this lesson anytime.
          </span>
        )}
      </div>

      {err && <p className="mt-3 text-xs text-red-600">{err}</p>}
    </div>
  );
}