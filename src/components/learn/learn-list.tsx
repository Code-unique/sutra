"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, CheckCircle2, Search, BookOpen } from "lucide-react";
import type { ClassProgress } from "@/lib/progress-helpers";
import EmptyState from "@/components/shared/empty-state";

export default function LearnList({ enrolled }: { enrolled: ClassProgress[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "pending">("all");

  const filtered = enrolled.filter((c) => {
    if (filter !== "all" && c.status !== filter) return false;
    if (query && !c.title.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  if (enrolled.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No classes yet"
        description="Request enrollment in a program to unlock its lessons."
        action={
          <Link href="/classes" className="btn btn-primary inline-flex">
            Explore programs <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />
    );
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="input pl-9"
            placeholder="Search classes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {(["all", "active", "pending"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-xs capitalize ${
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground/70 hover:bg-muted/70"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground text-sm">No matches.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const done = c.percent === 100;
            const href =
              c.status === "active" ? `/dashboard/classes/${c.slug}` : `/classes/${c.slug}`;

            return (
              <Link
                key={c.classId}
                href={href}
                className="card p-4 flex items-center gap-4 hover:border-primary transition-colors group"
              >
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                  <img
                    src={c.coverImage}
                    alt={c.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-serif text-lg text-foreground leading-tight truncate">
                      {c.title}
                    </h3>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                        c.status === "active"
                          ? "bg-green-100 text-green-800"
                          : c.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {c.level} · {c.duration}
                  </p>

                  {c.status === "active" && (
                    <>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-1">
                        <div
                          className={`h-full ${done ? "bg-green-600" : "bg-primary"}`}
                          style={{ width: `${c.percent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>
                          {c.completedLessons}/{c.totalLessons} lessons
                        </span>
                        <span className="font-medium text-foreground">
                          {done ? "✓ Done" : `${c.percent}%`}
                        </span>
                      </div>
                    </>
                  )}

                  {c.status === "pending" && (
                    <p className="text-xs text-amber-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Waiting for admin approval
                    </p>
                  )}

                  {c.status === "rejected" && (
                    <p className="text-xs text-red-600">Request was declined.</p>
                  )}
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}