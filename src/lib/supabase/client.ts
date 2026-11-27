import { createBrowserClient } from "@supabase/ssr";

import { requireSupabaseConfig } from "@/config/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for Client Components. `createBrowserClient` is a singleton,
 * so calling this from multiple components is safe.
 */
export function createClient() {
  const { url, publishableKey } = requireSupabaseConfig();

  return createBrowserClient<Database>(url, publishableKey);
}
