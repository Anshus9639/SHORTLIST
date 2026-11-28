"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

/**
 * Get all education records for the current user's candidate profile.
 */
export async function getCandidateEducation(): Promise<
  Database["public"]["Tables"]["candidate_education"]["Row"][]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("candidate_education")
    .select("*")
    .eq("candidate_user_id", user.id)
    .order("start_date", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Error fetching candidate education:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Add an education record to the current user's candidate profile.
 */
export async function addCandidateEducation(
  input: Database["public"]["Tables"]["candidate_education"]["Insert"]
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

  const educationData = {
    ...input,
    candidate_user_id: user.id,
  };

  const { error } = await supabase
    .from("candidate_education")
    .insert(educationData);

  if (error) {
    console.error("Error adding candidate education:", error);
    return { success: false, error: "Failed to add education" };
  }

  return { success: true };
}

/**
 * Update an education record for the current user's candidate profile.
 */
export async function updateCandidateEducation(
  id: string,
  input: Database["public"]["Tables"]["candidate_education"]["Update"]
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
    .from("candidate_education")
    .update(input)
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error updating candidate education:", error);
    return { success: false, error: "Failed to update education" };
  }

  return { success: true };
}

/**
 * Delete an education record from the current user's candidate profile.
 */
export async function deleteCandidateEducation(id: string): Promise<{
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
    .from("candidate_education")
    .delete()
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error deleting candidate education:", error);
    return { success: false, error: "Failed to delete education" };
  }

  return { success: true };
}