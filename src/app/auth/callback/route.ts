import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";

import { isSupabaseConfigured } from "@/config/env";
import { getSafeRedirectPath } from "@/lib/auth/utils";
import { createClient } from "@/lib/supabase/server";

/**
 * Handles Supabase auth redirects:
 * - `code` for PKCE email confirmation and password recovery
 * - `token_hash` + `type` for token-based email templates
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = getSafeRedirectPath(searchParams.get("next"));

  /**
   * Resolve the destination and re-check the origin. This catches URL
   * normalization tricks (for example backslashes) that could otherwise turn
   * a relative path into an external redirect.
   */
  function destination(): URL {
    const url = new URL(next, origin);
    return url.origin === origin ? url : new URL("/account", origin);
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(new URL("/login?error=config", origin));
  }

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(destination());
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    });

    if (!error) {
      return NextResponse.redirect(destination());
    }
  }

  return NextResponse.redirect(new URL("/login?error=callback", origin));
}
