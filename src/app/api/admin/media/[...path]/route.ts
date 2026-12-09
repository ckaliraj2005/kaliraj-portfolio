import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { path } = await context.params;
  const joined = path.join("/");
  if (!joined || joined.includes("..")) {
    return NextResponse.json({ error: "Invalid asset path." }, { status: 400 });
  }
  const file = await getCmsStore().getAdminMediaFile(joined);
  if (!file) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "no-store",
    },
  });
}
