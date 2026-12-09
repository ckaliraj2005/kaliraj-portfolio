import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";

export async function POST() {
  await getCmsStore().logoutAdmin();
  return NextResponse.json({ ok: true });
}
