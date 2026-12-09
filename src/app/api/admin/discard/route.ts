import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, requireAdmin } from "@/lib/api-helpers";

export async function POST() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    await getCmsStore().discardDraftChanges(auth.admin);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
