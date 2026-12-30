import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ClassProgress } from "@/lib/progress-helpers";

export default function EnrolledClassCard({ cls }: { cls: ClassProgress }) {
  const done = cls.percent === 100;

  return (
    <div className="card overflow-hidden group">
      <Link href={`/dashboard/classes/${cls.slug}`} className="block">
        <div className="aspect-[16/9] overflow-hidden bg-muted">
          <img
            src={cls.coverImage}
            alt={cls.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      </Link>
      <div className="p-4">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
          {cls.level} · {cls.duration}
        </p>
        <Link href={`/dashboard/classes/${cls.slug}`}>
          <h3 className="font-serif text-lg text-foreground group-hover:text-primary transition-colors leading-tight">
            {cls.title}
          </h3>
        </Link>

        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>{cls.completedLessons}/{cls.totalLessons}</span>
            <span className={done ? "text-green-700 font-medium" : ""}>{cls.percent}%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full ${done ? "bg-green-600" : "bg-primary"} transition-all`}
              style={{ width: `${cls.percent}%` }}
            />
          </div>
        </div>

        <div className="mt-4">
          {!done && cls.nextLessonId ? (
            <Link href={`/learn/${cls.nextLessonId}`} className="btn btn-primary text-xs w-full justify-center">
              Continue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-green-700 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Completed
            </span>
          )}
        </div>
      </div>
    </div>
  );
}