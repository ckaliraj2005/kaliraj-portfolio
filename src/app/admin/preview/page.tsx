import { redirect } from "next/navigation";
import { getCmsStore } from "@/lib/cms";
import { PortfolioView } from "@/components/portfolio/PortfolioView";

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage() {
  const store = getCmsStore();
  const admin = await store.getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  const draft = await store.getDraftPortfolio();
  return <PortfolioView data={draft} isPreviewMode />;
}
