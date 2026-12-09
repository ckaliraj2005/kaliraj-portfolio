import { NextRequest, NextResponse } from "next/server";
import { getCmsStore } from "@/lib/cms";
import { checkRateLimit, hashIp } from "@/lib/security";
import { contactMessageSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const ipHash = hashIp(ip);
    const limit = checkRateLimit(`contact:${ipHash}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many contact submissions. Please retry in ${limit.retryAfterSec} seconds.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form input." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot && parsed.data.honeypot.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const saved = await getCmsStore().submitContactMessage({
      senderName: parsed.data.senderName,
      senderEmail: parsed.data.senderEmail,
      subject: parsed.data.subject,
      message: parsed.data.message,
      ipHash,
    });

    return NextResponse.json({ id: saved.id, message: "Thank you! Your message has been sent." }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to send message.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
