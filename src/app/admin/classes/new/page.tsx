import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import ClassForm from "@/components/admin/class-form";
import PageHeader from "@/components/shared/page-header";

async function Guard() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");
  return <ClassForm />;
}

export default function NewClassPage() {
  return (
    <>
      <PageHeader label="Classes" title="New class" backHref="/admin/classes" backLabel="Back to classes" />
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}><Guard /></Suspense>
    </>
  );
}