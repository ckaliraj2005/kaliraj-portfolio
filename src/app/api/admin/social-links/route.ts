import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { socialLinkSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    return NextResponse.json(await getCmsStore().listSocialLinks());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const body = await req.json();
    const parsed = socialLinkSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid social link input.");
    }
    return NextResponse.json(await getCmsStore().createSocialLink(auth.admin, parsed.data), { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
