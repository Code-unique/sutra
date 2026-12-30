"use client";

import Link from "next/link";
import { useState } from "react";
import {
  PlayCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Lock,
  FolderOpen,
  FileText,
} from "lucide-react";
import type { LessonNode } from "@/lib/lesson-tree";

export default function LessonTree({
  nodes,
  completedIds,
  canWatch,
  enrollState,
  onRequestEnroll,
}: {
  nodes: LessonNode[];
  completedIds: Set<string>;
  canWatch: boolean;
  enrollState?: "none" | "pending" | "active" | "rejected";
  onRequestEnroll?: () => void;
}) {
  return (
    <div className="border-t border-border">
      {nodes.map((n, i) => (
        <TreeNode
          key={n._id}
          node={n}
          index={i}
          depth={0}
          completedIds={completedIds}
          canWatch={canWatch}
          enrollState={enrollState}
          onRequestEnroll={onRequestEnroll}
        />
      ))}
    </div>
  );
}

function TreeNode({
  node,
  index,
  depth,
  completedIds,
  canWatch,
  enrollState,
  onRequestEnroll,
}: {
  node: LessonNode;
  index: number;
  depth: number;
  completedIds: Set<string>;
  canWatch: boolean;
  enrollState?: "none" | "pending" | "active" | "rejected";
  onRequestEnroll?: () => void;
}) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.children.length > 0;

  if (hasChildren) {
    const Icon = node.kind === "module" ? FolderOpen : FileText;
    return (
      <div className={depth === 0 ? "border-b border-border" : ""}>
        <button
          onClick={() => setOpen(!open)}
          className={`w-full flex items-center gap-2 py-3 px-2 -mx-2 hover:bg-muted/40 rounded text-left ${
            depth === 1 ? "pl-4" : depth === 2 ? "pl-8" : depth > 2 ? "pl-12" : ""
          }`}
        >
          {open ? (
            <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />
          )}
          <Icon
            className={`w-4 h-4 shrink-0 ${
              node.kind === "module" ? "text-primary" : "text-muted-foreground"
            }`}
          />
          <span className="font-medium text-foreground flex-1 truncate">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground mr-2">
              {node.kind}
            </span>
            {node.title}
          </span>
          <span className="text-xs text-muted-foreground shrink-0">{node.children.length}</span>
        </button>

        {open && (
          <div>
            {node.children.map((c, i) => (
              <TreeNode
                key={c._id}
                node={c}
                index={i}
                depth={depth + 1}
                completedIds={completedIds}
                canWatch={canWatch}
                enrollState={enrollState}
                onRequestEnroll={onRequestEnroll}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Leaf — watchable lesson
  const done = completedIds.has(node._id);
  const paddingLeft =
    depth === 0 ? "pl-2" : depth === 1 ? "pl-6" : depth === 2 ? "pl-10" : "pl-14";

  return (
    <div className={depth === 0 ? "border-b border-border" : ""}>
      <div
        className={`flex flex-col sm:flex-row sm:items-center gap-2 py-3.5 min-h-[56px] ${paddingLeft}`}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-xs font-mono text-muted-foreground shrink-0 w-6">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            {canWatch ? (
              <Link
                href={`/learn/${node._id}`}
                className="font-medium text-foreground text-sm leading-snug hover:text-primary transition-colors"
              >
                {node.kind === "sublesson" && (
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground mr-2">
                    sub
                  </span>
                )}
                {node.title}
              </Link>
            ) : (
              <p className="font-medium text-foreground text-sm leading-snug">
                {node.kind === "sublesson" && (
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground mr-2">
                    sub
                  </span>
                )}
                {node.title}
              </p>
            )}
            {node.duration && (
              <p className="text-[10px] text-muted-foreground mt-0.5">{node.duration} min</p>
            )}
          </div>
        </div>

        <div className="sm:shrink-0 sm:w-36 flex justify-end">
          {!canWatch ? (
            enrollState === "pending" ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-600">
                <Lock className="w-4 h-4" /> Pending
              </span>
            ) : enrollState === "rejected" ? (
              <span className="text-xs text-red-600">Rejected</span>
            ) : onRequestEnroll ? (
              <button
                onClick={onRequestEnroll}
                className="text-xs font-medium text-primary hover:underline"
              >
                Request access
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="w-4 h-4" /> Locked
              </span>
            )
          ) : done ? (
            // ⬇️ Done badge is now a link — rewatchable
            <Link
              href={`/learn/${node._id}`}
              className="inline-flex items-center gap-1.5 text-xs text-green-700 hover:text-primary transition-colors px-2 py-1 rounded"
            >
              <CheckCircle2 className="w-4 h-4" /> Done
              <span className="text-[10px] opacity-70">· Rewatch</span>
            </Link>
          ) : (
            <Link
              href={`/learn/${node._id}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline px-2 py-1"
            >
              <PlayCircle className="w-4 h-4" /> Watch
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}