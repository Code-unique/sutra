import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { BookOpen, ArrowRight } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import { Lesson } from "@/models/Lesson";
import PageHeader from "@/components/shared/page-header";
import EmptyState from "@/components/shared/empty-state";

async function ClassList() {
  await connection();
  await connectDB();
  const classes = await ClassModel.find({ active: true }).sort({ order: 1 }).lean();
  const counts = await Lesson.aggregate([{ $group: { _id: "$classId", n: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((c: any) => [String(c._id), c.n]));

  if (!classes.length) {
    return <EmptyState icon={BookOpen} title="No programs yet" description="Check back soon." />;
  }

  return (
    <div className="space-y-6 md:space-y-10">
      {classes.map((c: any, i: number) => (
        <Link
          key={String(c._id)}
          href={`/classes/${c.slug}`}
          className="group block rounded-2xl overflow-hidden border border-border hover:border-primary transition-colors"
        >
          {/* Mobile-first editorial: image top, text below */}
          <div className="grid md:grid-cols-5 gap-0">
            <div className="md:col-span-2 aspect-[16/10] md:aspect-auto overflow-hidden bg-muted relative">
              <img
                src={c.coverImage}
                alt={c.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 md:absolute md:inset-0"
              />
              <span className="absolute top-3 left-3 text-[10px] uppercase tracking-widest bg-background/90 backdrop-blur px-2.5 py-1 rounded-full">
                {c.level}
              </span>
            </div>
            <div className="md:col-span-3 p-5 md:p-8 flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                  {c.duration}
                </p>
                <h2 className="font-serif text-2xl md:text-4xl text-foreground group-hover:text-primary transition-colors leading-tight">
                  {c.title}
                </h2>
                <p className="text-sm text-muted-foreground mt-3 line-clamp-3">
                  {c.shortDescription || c.description}
                </p>
              </div>
              <div className="flex items-center justify-between mt-6">
                <span className="text-xs text-muted-foreground">
                  {countMap.get(String(c._id)) ?? 0} items
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Explore <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function ClassesPage() {
  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 px-4 md:px-6">
      <div className="container mx-auto max-w-6xl">
        <PageHeader
          label="Programs"
          title="The paths."
          subtitle="Intensive, self-paced disciplines. Taught hands-on in small batches."
        />
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <ClassList />
        </Suspense>
      </div>
    </div>
  );
}