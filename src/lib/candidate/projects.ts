"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

/**
 * Get all project records for the current user's candidate profile.
 */
export async function getCandidateProjects(): Promise<
  Database["public"]["Tables"]["candidate_projects"]["Row"][]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("candidate_projects")
    .select("*")
    .eq("candidate_user_id", user.id)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching candidate projects:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Add a project record to the current user's candidate profile.
 */
export async function addCandidateProject(
  input: Database["public"]["Tables"]["candidate_projects"]["Insert"]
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

  const projectData = {
    ...input,
    candidate_user_id: user.id,
  };

  const { error } = await supabase
    .from("candidate_projects")
    .insert(projectData);

  if (error) {
    console.error("Error adding candidate project:", error);
    return { success: false, error: "Failed to add project" };
  }

  return { success: true };
}

/**
 * Update a project record for the current user's candidate profile.
 */
export async function updateCandidateProject(
  id: string,
  input: Database["public"]["Tables"]["candidate_projects"]["Update"]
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
    .from("candidate_projects")
    .update(input)
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error updating candidate project:", error);
    return { success: false, error: "Failed to update project" };
  }

  return { success: true };
}

/**
 * Delete a project record from the current user's candidate profile.
 */
export async function deleteCandidateProject(id: string): Promise<{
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
    .from("candidate_projects")
    .delete()
    .eq("id", id)
    .eq("candidate_user_id", user.id);

  if (error) {
    console.error("Error deleting candidate project:", error);
    return { success: false, error: "Failed to delete project" };
  }

  return { success: true };
}