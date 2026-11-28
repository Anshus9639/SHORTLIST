"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

/**
 * Get all skills for the current user's candidate profile.
 */
export async function getCandidateSkills(): Promise<
  Database["public"]["Tables"]["candidate_skills"]["Row"][]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("candidate_skills")
    .select("*")
    .eq("candidate_user_id", user.id)
    .order("is_primary", { ascending: false })
    .order("skill_name", { ascending: true });

  if (error) {
    console.error("Error fetching candidate skills:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Add a skill to the current user's candidate profile.
 */
export async function addCandidateSkill(
  input: Database["public"]["Tables"]["candidate_skills"]["Insert"]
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

  // Ensure the candidate_user_id matches the authenticated user
  const skillData = {
    ...input,
    candidate_user_id: user.id,
    normalized_name: input.skill_name.trim().toLowerCase(),
  };

  const { error } = await supabase
    .from("candidate_skills")
    .insert(skillData);

  if (error) {
    console.error("Error adding candidate skill:", error);
    if (error.code === "23505") {
      return { success: false, error: "You already have this skill" };
    }
    return { success: false, error: "Failed to add skill" };
  }

  return { success: true };
}

/**
 * Update a skill for the current user's candidate profile.
 */
export async function updateCandidateSkill(
  id: string,
  input: Database["public"]["Tables"]["candidate_skills"]["Update"]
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

  // If skill_name is being updated, also update normalized_name
  const updateData = { ...input };
  if (input.skill_name) {
    updateData.normalized_name = input.skill_name.trim().toLowerCase();
  }

  const { error } = await supabase
    .from("candidate_skills")
    .update(updateData)
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error updating candidate skill:", error);
    if (error.code === "23505") {
      return { success: false, error: "You already have this skill" };
    }
    return { success: false, error: "Failed to update skill" };
  }

  return { success: true };
}

/**
 * Delete a skill from the current user's candidate profile.
 */
export async function deleteCandidateSkill(id: string): Promise<{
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
    .from("candidate_skills")
    .delete()
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error deleting candidate skill:", error);
    return { success: false, error: "Failed to delete skill" };
  }

  return { success: true };
}