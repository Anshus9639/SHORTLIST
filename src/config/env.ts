/**
 * Public runtime configuration.
 *
 * Only `NEXT_PUBLIC_*` values are read here because this module is safe to
 * import from both Server and Client Components. Never add secrets.
 */

const rawAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

/**
 * Absolute base URL used for auth redirects and metadata.
 * Falls back to localhost so development and CI builds never crash.
 */
export function getAppUrl(): string {
  const candidate = rawAppUrl && /^https?:\/\//.test(rawAppUrl)
    ? rawAppUrl
    : "http://localhost:3000";

  return candidate.replace(/\/+$/, "");
}

export type SupabasePublicConfig = {
  url: string;
  publishableKey: string;
};

/**
 * Returns the public Supabase configuration when both values are present and
 * look plausible, otherwise `null`.
 */
export function getSupabaseConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) {
    return null;
  }

  if (!/^https?:\/\//.test(url)) {
    return null;
  }

  return { url: url.replace(/\/+$/, ""), publishableKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Used by Supabase client factories. Throws a descriptive error instead of
 * failing later with an opaque network or auth error.
 */
export function requireSupabaseConfig(): SupabasePublicConfig {
  const config = getSupabaseConfig();

  if (!config) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local. " +
        "See docs/SUPABASE_SETUP.md.",
    );
  }

  return config;
}
