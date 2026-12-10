import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { getSupabaseEnv, isSupabaseConfigured, isValidHttpUrl } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getCmsStore();
  const { url, anonKey, serviceKey } = getSupabaseEnv();
  let dbReady = true;
  let dbError: string | null = null;

  try {
    await store.hasAdminAccount();
  } catch (err) {
    dbReady = false;
    dbError = err instanceof Error ? err.message : "Database check failed";
  }

  return NextResponse.json(
    {
      status: "ok",
      mode: store.modeName(),
      supabaseConfigured: isSupabaseConfigured(),
      isVercelLocal: Boolean(process.env.VERCEL && store.modeName() === "local"),
      envCheck: {
        hasValidSupabaseUrl: isValidHttpUrl(url),
        hasAnonKey: Boolean(anonKey),
        hasServiceRoleKey: Boolean(serviceKey),
      },
      dbReady,
      dbError,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
