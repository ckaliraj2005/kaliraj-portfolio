import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

const completeSchema = z.object({
  storagePath: z.string().min(1),
  fileName: z.string().min(1),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const body = await req.json();
    const parsed = completeSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("storagePath and fileName are required.");
    }
    const created = await getCmsStore().completeResumeSignedUpload(auth.admin, parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
