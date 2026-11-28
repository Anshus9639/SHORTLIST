"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import { jobSkillFormSchema, type JobSkillFormValues } from "@/lib/validation/job";

/**
 * Add a skill to a job.
 */
export async function addJobSkill(
  jobId: string,
  input: JobSkillFormValues
): Promise<{
  success: boolean;
  skillId?: string;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Validate input
  const parsed = jobSkillFormSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input" };
  }

  const data = parsed.data;

  // Verify user can manage skills for this job
  const { data: job } = await supabase
    .from("jobs")
    .select("organization_id")
    .eq("id", jobId)
    .single();

  if (!job) {
    return { success: false, error: "Job not found" };
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", job.organization_id)
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (!membership || !["owner", "recruiter"].includes(membership.role)) {
    return { success: false, error: "You don't have permission to manage skills for this job." };
  }

  const normalizedName = data.skill_name.trim().toLowerCase();

  const { data: skill, error } = await supabase
    .from("job_skills")
    .insert({
      job_id: jobId,
      skill_name: data.skill_name.trim(),
      normalized_name: normalizedName,
      requirement_type: data.requirement_type,
    } as Database["public"]["Tables"]["job_skills"]["Insert"])
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "This skill already exists for this job." };
    }
    console.error("Error adding job skill:", error);
    return { success: false, error: "Failed to add skill" };
  }

  return { success: true, skillId: skill.id };
}

/**
 * Remove a skill from a job.
 */
export async function removeJobSkill(jobId: string, skillId: string): Promise<{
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

  // Verify user can manage skills for this job
  const { data: job } = await supabase
    .from("jobs")
    .select("organization_id")
    .eq("id", jobId)
    .single();

  if (!job) {
    return { success: false, error: "Job not found" };
  }

  const { data: membership } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", job.organization_id)
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  if (!membership || !["owner", "recruiter"].includes(membership.role)) {
    return { success: false, error: "You don't have permission to manage skills for this job." };
  }

  const { error } = await supabase
    .from("job_skills")
    .delete()
    .eq("id", skillId)
    .eq("job_id", jobId);

  if (error) {
    console.error("Error removing job skill:", error);
    return { success: false, error: "Failed to remove skill" };
  }

  return { success: true };
}

/**
 * Get all skills for a job.
 */
export async function getJobSkills(jobId: string): Promise<Database["public"]["Tables"]["job_skills"]["Row"][]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("job_skills")
    .select("*")
    .eq("job_id", jobId)
    .order("requirement_type", { ascending: false })
    .order("skill_name", { ascending: true });

  return data ?? [];
}