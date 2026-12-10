import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { isSupabaseConfigured, isValidHttpUrl } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getCmsStore();
  let dbReady = true;
  let dbError: string | null = null;

  try {
    await store.hasAdminAccount();
  } catch (err) {
    dbReady = false;
    dbError = err instanceof Error ? err.message : "Database check failed";
  }

  return NextResponse.json({
    status: "ok",
    mode: store.modeName(),
    supabaseConfigured: isSupabaseConfigured(),
    envCheck: {
      hasValidSupabaseUrl: isValidHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
      hasAnonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()),
      hasServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
    },
    dbReady,
    dbError,
  });
}
