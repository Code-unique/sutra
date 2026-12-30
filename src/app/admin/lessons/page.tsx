import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Plus, PlayCircle, FolderOpen, FileText } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import { ClassModel } from "@/models/Class";
import { buildTree } from "@/lib/lesson-tree";
import PageHeader from "@/components/shared/page-header";
import EmptyState from "@/components/shared/empty-state";

async function List() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const classes = await ClassModel.find().sort({ order: 1 }).lean();
  const lessons = await Lesson.find().sort({ order: 1 }).lean();

  const byClass = new Map<string, any[]>();
  lessons.forEach((l: any) => {
    const k = String(l.classId);
    if (!byClass.has(k)) byClass.set(k, []);
    byClass.get(k)!.push(l);
  });

  return (
    <>
      <PageHeader
        label="Lessons"
        title="Lessons"
        subtitle={`${lessons.length} items across ${classes.length} classes`}
        action={<Link href="/admin/lessons/new" className="btn btn-primary text-sm"><Plus className="w-4 h-4" /> New item</Link>}
      />

      {lessons.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="No lessons yet"
          description="Start by creating a module, then chapters and lessons below it."
          action={<Link href="/admin/lessons/new" className="btn btn-primary inline-flex"><Plus className="w-4 h-4" /> Create lesson</Link>}
        />
      ) : (
        <div className="space-y-10">
          {classes.map((c: any) => {
            const list = byClass.get(String(c._id)) ?? [];
            if (list.length === 0) return null;
            const tree = buildTree(list);
            return (
              <div key={String(c._id)}>
                <h2 className="font-serif text-xl text-foreground mb-3">{c.title}</h2>
                <div className="border-t border-border">
                  {tree.map((n) => (
                    <AdminNode key={n._id} node={n} depth={0} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function AdminNode({ node, depth }: { node: any; depth: number }) {
  const Icon =
    node.kind === "module" ? FolderOpen : node.kind === "chapter" ? FileText : PlayCircle;
  const isLeaf = node.children.length === 0;

  return (
    <>
      <Link
        href={`/admin/lessons/${node._id}`}
        className="flex items-center gap-3 py-2.5 border-b border-border hover:bg-muted/40 px-2 -mx-2 rounded"
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <Icon className={`w-4 h-4 shrink-0 ${node.kind === "module" ? "text-primary" : "text-muted-foreground"}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground truncate">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground mr-2">
              {node.kind}
            </span>
            {node.title}
          </p>
          {!isLeaf && (
            <p className="text-[10px] text-muted-foreground">{node.children.length} children</p>
          )}
        </div>
      </Link>
      {node.children.map((c: any) => (
        <AdminNode key={c._id} node={c} depth={depth + 1} />
      ))}
    </>
  );
}

export default function AdminLessonsPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <List />
    </Suspense>
  );
}