import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { educationSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    return NextResponse.json(await getCmsStore().listEducation());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  try {
    const body = await req.json();
    const parsed = educationSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Invalid education input.");
    }
    const created = await getCmsStore().createEducation(auth.admin, {
      ...parsed.data,
      endDate: parsed.data.isCurrent ? null : parsed.data.endDate || null,
      gradeOrScore: parsed.data.gradeOrScore || null,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
