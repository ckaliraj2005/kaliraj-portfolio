import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { checkRateLimit, hashIp } from "@/lib/security";
import { loginSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const limit = checkRateLimit(`login:${hashIp(ip)}`, 15, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please wait ${limit.retryAfterSec} seconds.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid credentials." }, { status: 400 });
    }

    const admin = await getCmsStore().loginAdmin(parsed.data.email, parsed.data.password);
    return NextResponse.json({ admin });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Authentication failed.";
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}
