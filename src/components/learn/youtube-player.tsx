"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, Play } from "lucide-react";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<any> | null = null;
let ytApiPatched = false;

function loadYouTubeApi(): Promise<any> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.YT && window.YT.Player && ytApiPatched) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      // Patch receiveMessage to accept both origins — fixes the known YouTube
      // localhost bug: www-widgetapi.js posts to https://www.youtube.com but
      // the iframe's origin is http://localhost:3000.
      if (window.YT?.Player?.prototype?.receiveMessage) {
        const originalReceive = window.YT.Player.prototype.receiveMessage;
        window.YT.Player.prototype.receiveMessage = function (event: any) {
          const allowed = [window.location.origin, "https://www.youtube.com"];
          if (allowed.includes(event.origin)) {
            originalReceive.call(this, event);
          }
        };
      }
      ytApiPatched = true;
      resolve(window.YT);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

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
  const playerRef = useRef<any>(null);
  const [completed, setCompleted] = useState(Boolean(alreadyCompleted));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  // Measure container width after layout has fully settled
  useEffect(() => {
    function measure() {
      const el = wrapRef.current;
      if (!el) return;
      const w = Math.max(Math.round(el.clientWidth), 200);
      const h = Math.round((w * 9) / 16);
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    }

    // Two RAFs guarantee the browser has completed layout before measuring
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

  // Create the YT.Player once "playing" is true and we have a measured box
  useEffect(() => {
    if (!playing || box.w === 0) return;
    let cancelled = false;

    (async () => {
      const YT = await loadYouTubeApi();
      if (cancelled || !YT || !wrapRef.current) return;

      // Destroy previous player
      try {
        playerRef.current?.destroy?.();
      } catch {}
      playerRef.current = null;

      const host = wrapRef.current.querySelector(
        "[data-yt-host]"
      ) as HTMLDivElement | null;
      if (!host) return;
      host.innerHTML = "";

      playerRef.current = new YT.Player(host, {
        videoId: youtubeId,
        width: box.w,   // pixel NUMBER — critical for mobile
        height: box.h,  // pixel NUMBER — critical for mobile
        // origin MUST be top-level (not inside playerVars)
        origin:
          typeof window !== "undefined" ? window.location.origin : "",
        playerVars: {
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
          controls: 1,
          fs: 1,
          autoplay: 1,
          mute: 1,
        },
        events: {
          onReady: (e: any) => {
            setReady(true);
            try {
              e.target.setSize(box.w, box.h);
            } catch {}
            e.target.addEventListener?.("onStateChange", (ev: any) => {
              if (ev.data === 0) markWatched();
            });
          },
        },
      });
    })();

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy?.();
      } catch {}
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, box.w, box.h, youtubeId]);

  // Auto-mark complete after 15s of playing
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
          {/* Click-to-play poster (before playing) */}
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
                  (e.currentTarget as HTMLImageElement).src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
                }}
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/95 flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform">
                  <Play
                    className="w-7 h-7 md:w-8 md:h-8 text-primary ml-1"
                    fill="currentColor"
                  />
                </div>
              </div>
            </button>
          )}

          {/* YT.Player host (after click) */}
          {playing && (
            <div
              data-yt-host
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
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