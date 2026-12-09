import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { setupAdminSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const store = getCmsStore();
    if (await store.hasAdminAccount()) {
      return NextResponse.json({ error: "Initial admin setup is already completed." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = setupAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
    }

    const requiredToken = process.env.ADMIN_SETUP_TOKEN?.trim();
    if (requiredToken && parsed.data.setupToken !== requiredToken) {
      return NextResponse.json({ error: "Invalid setup token." }, { status: 403 });
    }

    const admin = await store.setupFirstAdmin({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      password: parsed.data.password,
    });

    return NextResponse.json({ admin }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to initialize admin.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
