import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, requireAdmin } from "@/lib/api-helpers";

export async function POST(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const { id } = await context.params;
    const archived = await getCmsStore().archiveResume(auth.admin, id);
    return NextResponse.json(archived);
  } catch (err) {
    return handleApiError(err);
  }
}
