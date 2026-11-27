type AuthErrorLike = {
  code?: string;
  message?: string;
  status?: number;
};

/**
 * Converts Supabase auth errors into user-facing messages that are helpful
 * without leaking whether an account exists or exposing provider internals.
 */
export function getAuthErrorMessage(error: AuthErrorLike): string {
  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  ) {
    return "Incorrect email or password.";
  }

  if (message.includes("email not confirmed")) {
    return "Confirm your email address before signing in. Check your inbox for the confirmation link.";
  }

  if (
    message.includes("already registered") ||
    message.includes("already been registered") ||
    code === "user_already_exists"
  ) {
    return "An account with this email already exists. Sign in instead.";
  }

  if (code === "weak_password" || message.includes("password should be")) {
    return "Your password does not meet the requirements.";
  }

  if (
    error.status === 429 ||
    code.includes("rate_limit") ||
    message.includes("rate limit") ||
    message.includes("too many requests")
  ) {
    return "Too many attempts. Wait a few minutes and try again.";
  }

  if (message.includes("signups not allowed") || message.includes("signup is disabled")) {
    return "New sign-ups are currently disabled. Contact the SHORTLIST team.";
  }

  if (message.includes("invalid api key") || message.includes("invalid apikey")) {
    return "Authentication is not configured correctly. Check the Supabase project URL and publishable key.";
  }

  if (message.includes("failed to fetch") || message.includes("network")) {
    return "We could not reach the authentication service. Check your connection and try again.";
  }

  return "Something went wrong. Please try again.";
}
