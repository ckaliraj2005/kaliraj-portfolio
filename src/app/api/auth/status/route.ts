import { NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getCmsStore();
  try {
    const [hasAdmin, currentAdmin] = await Promise.all([
      store.hasAdminAccount(),
      store.getCurrentAdmin(),
    ]);
    return NextResponse.json({
      hasAdmin,
      authenticated: Boolean(currentAdmin),
      admin: currentAdmin,
      mode: store.modeName(),
      requiresSetupToken: Boolean(process.env.ADMIN_SETUP_TOKEN?.trim()),
    });
  } catch (err) {
    return NextResponse.json(
      {
        hasAdmin: false,
        authenticated: false,
        admin: null,
        mode: store.modeName(),
        requiresSetupToken: Boolean(process.env.ADMIN_SETUP_TOKEN?.trim()),
        error: err instanceof Error ? err.message : "Database not initialized.",
      },
      { status: 500 }
    );
  }
}
