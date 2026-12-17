import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard Pemilik · Rumah Makan Sipil",
};

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream-50 text-ink-900">
      <Suspense fallback={<div className="h-14 w-full animate-pulse bg-cream-100 lg:hidden" />}>
        <AdminDashboardNav />
      </Suspense>
      {/* Sidebar hanya di ≥ 1024 px (design-system §7); tablet memakai tab bawah agar kanban dapat lebar penuh. */}
      <div className="admin-shell lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">{children}</main>
      </div>
    </div>
  );
}

async function AdminDashboardNav() {
  await connection();
  const admin = await requireAdmin();
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.from("settings").select("store_name").eq("id", 1).maybeSingle();
  return <AdminNav userEmail={admin.email} storeName={data?.store_name ?? undefined} />;
}
