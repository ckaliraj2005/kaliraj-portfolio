import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getCmsStore().getPublishedPortfolio();
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
