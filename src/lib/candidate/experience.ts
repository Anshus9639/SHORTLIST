"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

/**
 * Get all experience records for the current user's candidate profile.
 */
export async function getCandidateExperiences(): Promise<
  Database["public"]["Tables"]["candidate_experiences"]["Row"][]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("candidate_experiences")
    .select("*")
    .eq("candidate_user_id", user.id)
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching candidate experiences:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Add an experience record to the current user's candidate profile.
 */
export async function addCandidateExperience(
  input: Database["public"]["Tables"]["candidate_experiences"]["Insert"]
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

  const experienceData = {
    ...input,
    candidate_user_id: user.id,
  };

  const { error } = await supabase
    .from("candidate_experiences")
    .insert(experienceData);

  if (error) {
    console.error("Error adding candidate experience:", error);
    return { success: false, error: "Failed to add experience" };
  }

  return { success: true };
}

/**
 * Update an experience record for the current user's candidate profile.
 */
export async function updateCandidateExperience(
  id: string,
  input: Database["public"]["Tables"]["candidate_experiences"]["Update"]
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

  const { error } = await supabase
    .from("candidate_experiences")
    .update(input)
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error updating candidate experience:", error);
    return { success: false, error: "Failed to update experience" };
  }

  return { success: true };
}

/**
 * Delete an experience record from the current user's candidate profile.
 */
export async function deleteCandidateExperience(id: string): Promise<{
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

  const { error } = await supabase
    .from("candidate_experiences")
    .delete()
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error deleting candidate experience:", error);
    return { success: false, error: "Failed to delete experience" };
  }

  return { success: true };
}