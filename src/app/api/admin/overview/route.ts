import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, requireAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const overview = await getCmsStore().getAdminOverview();
    return NextResponse.json(overview);
  } catch (err) {
    return handleApiError(err);
  }
}
