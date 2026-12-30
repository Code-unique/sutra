import { Suspense } from "react";
import { redirect, notFound } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ClassModel } from "@/models/Class";
import ClassForm from "@/components/admin/class-form";
import PageHeader from "@/components/shared/page-header";

async function Loader({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  await connection();
  const { id } = await paramsPromise;
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const cls = await ClassModel.findById(id).lean();
  if (!cls) notFound();
  return <ClassForm initial={JSON.parse(JSON.stringify(cls))} />;
}

export default function EditClassPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <PageHeader label="Classes" title="Edit class" backHref="/admin/classes" backLabel="Back to classes" />
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Loader paramsPromise={params} />
      </Suspense>
    </>
  );
}