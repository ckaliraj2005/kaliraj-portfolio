import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, requireAdmin, revalidatePublicPortfolio } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    let summary: string | undefined;
    try {
      const body = await req.json();
      if (typeof body?.summary === "string") summary = body.summary;
    } catch {
      // Optional body
    }
    const settings = await getCmsStore().publishAllChanges(auth.admin, summary);
    revalidatePublicPortfolio();
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
