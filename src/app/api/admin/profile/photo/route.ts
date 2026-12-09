import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return jsonError("Image file is required.");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const updated = await getCmsStore().uploadProfileImage(auth.admin, buffer, file.name, file.type);
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const updated = await getCmsStore().removeProfileImage(auth.admin);
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
