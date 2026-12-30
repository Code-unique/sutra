import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PageHeader({
  label,
  title,
  subtitle,
  backHref,
  backLabel,
  action,
}: {
  label?: string;
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-10">
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> {backLabel ?? "Back"}
        </Link>
      )}
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          {label && (
            <div className="flex items-center gap-3 mb-3">
              <div className="h-px w-10 bg-primary" />
              <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{label}</span>
            </div>
          )}
          <h1 className="font-serif text-4xl md:text-5xl text-foreground tracking-tight">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-3 max-w-2xl">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}