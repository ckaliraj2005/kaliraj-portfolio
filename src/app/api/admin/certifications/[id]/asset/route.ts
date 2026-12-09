import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const { id } = await context.params;
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return jsonError("Certificate image or PDF file is required.");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const updated = await getCmsStore().uploadCertificationAsset(auth.admin, id, buffer, file.name, file.type);
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
