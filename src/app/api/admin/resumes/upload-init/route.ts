import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

const initSchema = z.object({
  fileName: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const body = await req.json();
    const parsed = initSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("fileName is required.");
    }
    const result = await getCmsStore().initResumeSignedUpload(auth.admin, parsed.data.fileName);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
