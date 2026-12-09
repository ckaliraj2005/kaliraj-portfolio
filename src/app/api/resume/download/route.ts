import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  const file = await getCmsStore().getActivePublishedResumeFile();
  if (!file) {
    return NextResponse.json({ error: "No active resume is currently published." }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.record.fileName}"`,
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
