import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;
  const mode = req.nextUrl.searchParams.get("mode") === "download" ? "attachment" : "inline";
  const file = await getCmsStore().getAdminResumeFile(id);
  if (!file) {
    return NextResponse.json({ error: "Resume file not found." }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${mode}; filename="${file.record.fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
