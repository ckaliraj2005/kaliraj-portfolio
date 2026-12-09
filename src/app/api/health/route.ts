import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";

export async function GET() {
  const store = getCmsStore();
  return NextResponse.json({ status: "ok", mode: store.modeName() });
}
