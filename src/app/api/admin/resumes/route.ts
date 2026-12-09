import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    return NextResponse.json(await getCmsStore().listResumes());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const form = await req.formData();
    const file = form.get("file");
    const notes = form.get("notes");
    if (!(file instanceof File)) {
      return jsonError("PDF resume file is required.");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const created = await getCmsStore().uploadDraftResume(
      auth.admin,
      buffer,
      file.name,
      typeof notes === "string" ? notes : undefined
    );
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
