import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import PageHeader from "@/components/shared/page-header";
import Uploader from "@/components/upload/uploader";

async function Guard() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  return <Uploader />;
}

export default function UploadPage() {
  return (
    <div className="pt-24 md:pt-32 pb-8 md:pb-20 px-4 md:px-6">
      <div className="container mx-auto max-w-2xl">
        <PageHeader
          label="Studio"
          title="Share your work"
          subtitle="Upload a photo of what you're making. Approved posts appear in the public gallery."
          backHref="/dashboard"
          backLabel="Back to dashboard"
        />
        <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
          <Guard />
        </Suspense>
      </div>
    </div>
  );
}