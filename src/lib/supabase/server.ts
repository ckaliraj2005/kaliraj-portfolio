import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function isValidHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getSupabaseEnv() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)?.trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return { url, anonKey, serviceKey };
}

export function isSupabaseConfigured(): boolean {
  if (process.env.CMS_MODE === "local") {
    return false;
  }
  const { url, anonKey, serviceKey } = getSupabaseEnv();
  if (!isValidHttpUrl(url) || !anonKey || !serviceKey) return false;
  if (url.includes("your-project-ref") || anonKey.includes("your-supabase") || serviceKey.includes("your-supabase")) {
    return false;
  }
  return true;
}

export async function createSupabaseServerAuthClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseEnv();

  return createServerClient(url!, anonKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where setting cookies is ignored
        }
      },
    },
  });
}

export function createSupabaseServiceClient(): SupabaseClient {
  const { url, serviceKey } = getSupabaseEnv();
  return createClient(url!, serviceKey!, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
