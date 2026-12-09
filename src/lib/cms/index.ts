import { isSupabaseConfigured } from "@/lib/supabase/server";
import { LocalCmsStore } from "./local-store";
import { SupabaseCmsStore } from "./supabase-store";
import type { CmsStore } from "./types";

const localStore = new LocalCmsStore();
const supabaseStore = new SupabaseCmsStore();

export function getCmsStore(): CmsStore {
  if (isSupabaseConfigured()) {
    return supabaseStore;
  }
  return localStore;
}
