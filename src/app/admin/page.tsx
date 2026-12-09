import { redirect } from "next/navigation";
import { getCmsStore } from "@/lib/cms";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const store = getCmsStore();
  const hasAdmin = await store.hasAdminAccount();
  if (!hasAdmin) {
    redirect("/admin/setup");
  }
  const admin = await store.getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return <AdminDashboardShell admin={admin} />;
}
