import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import type { AdminUser } from "@/types/cms";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleApiError(err: unknown) {
  const message = err instanceof Error ? err.message : "An unexpected error occurred.";
  const status = message.toLowerCase().includes("not found")
    ? 404
    : message.toLowerCase().includes("invalid email") || message.toLowerCase().includes("unauthorized")
    ? 401
    : 400;
  return jsonError(message, status);
}

export async function requireAdmin(): Promise<{ admin: AdminUser } | { response: NextResponse }> {
  const store = getCmsStore();
  const admin = await store.getCurrentAdmin();
  if (!admin) {
    return { response: NextResponse.json({ error: "Unauthorized. Admin sign-in required." }, { status: 401 }) };
  }
  return { admin };
}

export function revalidatePublicPortfolio() {
  try {
    revalidatePath("/");
  } catch {
    // Safe no-op outside Next.js server rendering context
  }
}
