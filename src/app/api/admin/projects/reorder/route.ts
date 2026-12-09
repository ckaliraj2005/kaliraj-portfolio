import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

const reorderSchema = z.object({ orderedIds: z.array(z.string().min(1)) });

export async function PUT(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const body = await req.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("orderedIds array is required.");
    }
    return NextResponse.json(await getCmsStore().reorderProjects(auth.admin, parsed.data.orderedIds));
  } catch (err) {
    return handleApiError(err);
  }
}
