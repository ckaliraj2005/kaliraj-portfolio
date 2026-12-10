import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { getSupabaseEnv, isValidHttpUrl } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getCmsStore();
  const { url, anonKey, serviceKey } = getSupabaseEnv();
  const isVercelLocal = Boolean(process.env.VERCEL && store.modeName() === "local");
  const envCheck = {
    hasValidSupabaseUrl: isValidHttpUrl(url),
    hasAnonKey: Boolean(anonKey),
    hasServiceRoleKey: Boolean(serviceKey),
  };

  try {
    const [hasAdmin, currentAdmin] = await Promise.all([
      store.hasAdminAccount(),
      store.getCurrentAdmin(),
    ]);
    return NextResponse.json(
      {
        hasAdmin,
        authenticated: Boolean(currentAdmin),
        admin: currentAdmin,
        mode: store.modeName(),
        isVercelLocal,
        envCheck,
        requiresSetupToken: Boolean(process.env.ADMIN_SETUP_TOKEN?.trim()),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        hasAdmin: false,
        authenticated: false,
        admin: null,
        mode: store.modeName(),
        isVercelLocal,
        envCheck,
        requiresSetupToken: Boolean(process.env.ADMIN_SETUP_TOKEN?.trim()),
        error: err instanceof Error ? err.message : "Database not initialized.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
