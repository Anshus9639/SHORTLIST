"use server";

import { redirect } from "next/navigation";

import { getAppUrl, isSupabaseConfigured } from "@/config/env";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import type { AuthActionState } from "@/lib/auth/types";
import { validationErrorState } from "@/lib/auth/utils";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  signUpSchema,
  updatePasswordSchema,
} from "@/lib/validation/auth";

const NOT_CONFIGURED_MESSAGE =
  "Authentication is not connected yet. Add your Supabase URL and publishable key to .env.local, then restart the dev server. See docs/SUPABASE_SETUP.md.";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function loginAction(values: unknown): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE };
  }

  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return validationErrorState(parsed.error);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(parsed.data.email),
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: getAuthErrorMessage(error) };
  }

  redirect("/account");
}

export async function signUpAction(values: unknown): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE };
  }

  const parsed = signUpSchema.safeParse(values);
  if (!parsed.success) {
    return validationErrorState(parsed.error);
  }

  const email = normalizeEmail(parsed.data.email);
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName.trim() },
      emailRedirectTo: `${getAppUrl()}/auth/callback?next=/account`,
    },
  });

  if (error) {
    return { status: "error", message: getAuthErrorMessage(error) };
  }

  // With email confirmation enabled, Supabase may return a user with an empty
  // identities array for an address that already exists.
  if (data.user && data.user.identities?.length === 0) {
    return {
      status: "error",
      message: "An account with this email already exists. Sign in instead.",
    };
  }

  if (data.session) {
    redirect("/account");
  }

  return {
    status: "success",
    email,
    message:
      "Check your inbox to confirm your email address. The link will bring you back to SHORTLIST.",
  };
}

export async function forgotPasswordAction(
  values: unknown,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE };
  }

  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    return validationErrorState(parsed.error);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    normalizeEmail(parsed.data.email),
    {
      redirectTo: `${getAppUrl()}/auth/callback?next=/reset-password`,
    },
  );

  if (error) {
    return { status: "error", message: getAuthErrorMessage(error) };
  }

  // Always report success so the screen cannot be used to enumerate accounts.
  return {
    status: "success",
    message:
      "If an account exists for that address, a password reset link is on its way.",
  };
}

export async function updatePasswordAction(
  values: unknown,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE };
  }

  const parsed = updatePasswordSchema.safeParse(values);
  if (!parsed.success) {
    return validationErrorState(parsed.error);
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    return {
      status: "error",
      message:
        "Your reset link has expired or is invalid. Request a new password reset email.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: getAuthErrorMessage(error) };
  }

  // Force a fresh sign-in with the new password.
  await supabase.auth.signOut();

  return {
    status: "success",
    message: "Password updated. Sign in with your new password.",
  };
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  redirect("/");
}
