import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { websiteSettingsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    return NextResponse.json(await getCmsStore().getWebsiteSettings());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const body = await req.json();
    const parsed = websiteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid website settings.");
    }
    return NextResponse.json(await getCmsStore().updateWebsiteSettings(auth.admin, parsed.data));
  } catch (err) {
    return handleApiError(err);
  }
}
