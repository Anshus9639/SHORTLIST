import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseConfig } from "@/config/env";
import type { Database } from "@/types/database";

/**
 * Refreshes the Supabase session and forwards updated cookies to both the
 * request (for Server Components) and the response (for the browser).
 *
 * Returns the response built by `setAll`; returning an earlier response would
 * drop the refreshed cookies and sign the user out on the next request.
 */
export async function updateSession(request: NextRequest) {
  const config = getSupabaseConfig();

  if (!config) {
    // The app must remain usable (and buildable) without credentials.
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    config.url,
    config.publishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });

          // Apply cache headers so a CDN never caches a response carrying
          // another user's refreshed session.
          Object.entries(headers ?? {}).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        },
      },
    },
  );

  // Verify the JWT signature. Do not use getSession() for auth decisions in
  // server code: it reads the cookie without revalidating it.
  await supabase.auth.getClaims();

  return supabaseResponse;
}
