"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

/**
 * Get all organization memberships for the current user.
 */
export async function getOrganizationMemberships(): Promise<
  (Database["public"]["Tables"]["organization_members"]["Row"] & {
    organizations: Database["public"]["Tables"]["organizations"]["Row"] | null;
  })[]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("organization_members")
    .select("*, organizations(*)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("role", { ascending: true });

  if (error) {
    console.error("Error fetching organization memberships:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Get organizations the current user belongs to.
 */
export async function getUserOrganizations(): Promise<
  Database["public"]["Tables"]["organizations"]["Row"][]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user organizations:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Create an organization and owner membership atomically via RPC.
 */
export async function createOrganization(
  input: Database["public"]["Functions"]["create_organization"]["Args"]
): Promise<{
  success: boolean;
  organizationId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { data, error } = await supabase.rpc("create_organization", {
    p_name: input.p_name,
    p_slug: input.p_slug,
    p_website: input.p_website ?? null,
    p_description: input.p_description ?? null,
    p_industry: input.p_industry ?? null,
    p_company_size: input.p_company_size ?? null,
    p_headquarters: input.p_headquarters ?? null,
    p_logo_url: input.p_logo_url ?? null,
  });

  if (error) {
    console.error("Error creating organization:", error);
    return { success: false, error: "Failed to create organization" };
  }

  return { success: true, organizationId: data as string };
}

/**
 * Get a single organization by ID.
 */
export async function getOrganizationById(
  id: string
): Promise<Database["public"]["Tables"]["organizations"]["Row"] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Error fetching organization:", error);
    return null;
  }

  return data;
}

/**
 * Update organization details (owner only).
 */
export async function updateOrganization(
  id: string,
  input: Database["public"]["Tables"]["organizations"]["Update"]
): Promise<{
  success: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Prevent updating verification_status and created_by via direct update
  const { verification_status: vs, created_by: cb, ...safeInput } = input;
  void vs;
  void cb;

  const { error } = await supabase
    .from("organizations")
    .update(safeInput)
    .eq("id", id)
    .eq("created_by", user.id);

  if (error) {
    console.error("Error updating organization:", error);
    return { success: false, error: "Failed to update organization" };
  }

  return { success: true };
}

/**
 * Check if the current user is the owner of the given organization.
 */
export async function isOrganizationOwner(organizationId: string): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data, error } = await supabase.rpc("is_organization_owner", {
    p_organization_id: organizationId,
  });

  if (error) {
    console.error("Error checking organization ownership:", error);
    return false;
  }

  return data === true;
}