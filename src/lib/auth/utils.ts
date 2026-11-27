import { z } from "zod";

import type { AuthActionState, AuthFieldErrors } from "@/lib/auth/types";

export const idleAuthState: AuthActionState = { status: "idle" };

export function validationErrorState(error: z.ZodError): AuthActionState {
  return {
    status: "error",
    message: "Check the highlighted fields and try again.",
    fieldErrors: z.flattenError(error).fieldErrors as AuthFieldErrors,
  };
}

/**
 * Only allow same-origin relative paths, preventing open redirects through
 * `?next=` values.
 */
export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/account",
): string {
  if (!value) {
    return fallback;
  }

  const candidate = value.trim();

  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return fallback;
  }

  return candidate;
}
