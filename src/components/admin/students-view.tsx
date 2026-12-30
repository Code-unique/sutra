"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Search, Check, X, Clock, Users } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";

type PendingRow = {
  enrollmentId: string;
  user: { firstName?: string; lastName?: string; email: string; avatar?: string };
  cls: { title: string; slug: string };
  requestedAt: string;
};

type StudentRow = {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedAt: string;
};

export default function StudentsView({
  pending,
  students,
}: {
  pending: PendingRow[];
  students: StudentRow[];
}) {
  const [tab, setTab] = useState<"pending" | "all">(pending.length > 0 ? "pending" : "all");
  const [query, setQuery] = useState("");

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border mb-6 overflow-x-auto">
        <button
          onClick={() => setTab("pending")}
          className={`px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
            tab === "pending"
              ? "border-primary text-primary font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Clock className="w-4 h-4 inline mr-1.5 -mt-0.5" />
          Pending
          {pending.length > 0 && (
            <span className="ml-2 bg-amber-100 text-amber-800 text-[10px] rounded-full px-1.5 py-0.5">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("all")}
          className={`px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
            tab === "all"
              ? "border-primary text-primary font-medium"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Users className="w-4 h-4 inline mr-1.5 -mt-0.5" />
          All students
          <span className="ml-2 text-muted-foreground text-[10px]">{students.length}</span>
        </button>
      </div>

      {tab === "pending" ? (
        pending.length === 0 ? (
          <EmptyState icon={Clock} title="No pending requests" description="Enrollment requests will appear here when students ask." />
        ) : (
          <div className="border-t border-border">
            {pending.map((p) => (
              <PendingRow key={p.enrollmentId} row={p} />
            ))}
          </div>
        )
      ) : (
        <>
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              className="input pl-9"
              placeholder="Search by name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {filteredStudents.length === 0 ? (
            <EmptyState icon={Users} title="No students found" description="Try a different search." />
          ) : (
            <div className="border-t border-border">
              {filteredStudents.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center gap-3 py-3 border-b border-border"
                >
                  {s.avatar ? (
                    <img src={s.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-muted shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground truncate text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{s.email}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                    {s.joinedAt}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

function PendingRow({ row }: { row: PendingRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState<null | "approve" | "reject">(null);

  const name = [row.user.firstName, row.user.lastName].filter(Boolean).join(" ") || "Unnamed";

  async function act(action: "approve" | "reject") {
    setBusy(action);
    try {
      const res = await fetch(`/api/enroll/${row.enrollmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(action === "approve" ? `Approved ${name}` : `Rejected ${name}`);
      router.refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="py-4 border-b border-border">
      <div className="flex items-start gap-3">
        {row.user.avatar ? (
          <img src={row.user.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground text-sm truncate">{name}</p>
          <p className="text-xs text-muted-foreground truncate">{row.user.email}</p>
          <p className="text-xs text-foreground mt-1">
            wants to join <strong>{row.cls.title}</strong>
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">{row.requestedAt}</p>
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => act("approve")}
          disabled={!!busy}
          className="btn btn-primary text-xs flex-1 justify-center"
        >
          <Check className="w-4 h-4" /> {busy === "approve" ? "Approving…" : "Approve"}
        </button>
        <button
          onClick={() => act("reject")}
          disabled={!!busy}
          className="btn btn-outline text-xs flex-1 justify-center"
        >
          <X className="w-4 h-4" /> {busy === "reject" ? "Rejecting…" : "Reject"}
        </button>
      </div>
    </div>
  );
}