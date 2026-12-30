import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDisplayName } from "@/lib/utils-roles";
import { getEnrolledClassesWithProgress } from "@/lib/progress-helpers";
import PageHeader from "@/components/shared/page-header";
import LearnList from "@/components/learn/learn-list";

async function LearnContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const enrolled = await getEnrolledClassesWithProgress(String(user._id));

  return (
    <>
      <PageHeader
        label="Learning"
        title={`Your lessons, ${getDisplayName(user)}.`}
        subtitle="Pick a class to continue."
        action={
          <Link href="/classes" className="btn btn-outline text-sm">Browse</Link>
        }
      />
      <LearnList enrolled={enrolled} />
    </>
  );
}

export default function LearnPage() {
  return (
    <div className="pt-24 md:pt-32 pb-8 md:pb-20 px-4 md:px-6">
      <div className="container mx-auto max-w-5xl">
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <LearnContent />
        </Suspense>
      </div>
    </div>
  );
}