import { Suspense } from "react";
import AdminSidebar from "@/components/admin/admin-sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pt-20 pb-24 md:pb-12 px-4 md:px-6">
      <div className="container mx-auto max-w-6xl flex flex-col md:flex-row gap-8">
        <Suspense fallback={<div className="hidden md:block w-56 shrink-0" />}>
          <AdminSidebar />
        </Suspense>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}