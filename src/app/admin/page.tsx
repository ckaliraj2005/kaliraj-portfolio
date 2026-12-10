import { redirect } from "next/navigation";
import { getCmsStore } from "@/lib/cms";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  try {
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
  } catch (err) {
    const digest = (err as { digest?: string })?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
      throw err;
    }
    console.error("AdminDashboardPage error:", err);
    const message = err instanceof Error ? err.message : "Database or environment configuration incomplete.";
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-12 text-[var(--text-primary)]">
        <div className="surface-card max-w-lg space-y-4 rounded-2xl p-6">
          <h1 className="text-lg font-semibold">Admin CMS Setup Required</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Unable to connect to the CMS database yet. Check that your Vercel Environment Variables
            (<code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,{" "}
            <code className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code>) are set and that{" "}
            <code className="font-mono text-xs">supabase/schema.sql</code> +{" "}
            <code className="font-mono text-xs">supabase/seed.sql</code> have been executed in Supabase.
          </p>
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs text-rose-500">
            {message}
          </p>
        </div>
      </main>
    );
  }
}
