import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { SESSION_COOKIE_NAME } from "@/lib/constants";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtectedAdminPage =
    pathname === "/admin" ||
    pathname.startsWith("/admin/preview");

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)?.trim();
  const anon = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  let isHttpUrl = false;
  if (url) {
    try {
      const parsed = new URL(url);
      isHttpUrl = parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      isHttpUrl = false;
    }
  }
  const useSupabase = Boolean(
    isHttpUrl && anon && service && !url!.includes("your-project-ref") && process.env.CMS_MODE !== "local"
  );

  if (!useSupabase) {
    if (isProtectedAdminPage) {
      const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
      if (!sessionCookie) {
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  try {
    const supabase = createServerClient(url!, anon!, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    if (isProtectedAdminPage && !data.user) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  } catch (err) {
    console.error("Middleware Supabase session check failed:", err);
    if (isProtectedAdminPage) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
