"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type SavedJobRow = Database["public"]["Tables"]["saved_jobs"]["Row"];
type JobRow = Database["public"]["Tables"]["jobs"]["Row"];

// Partial types for joined queries
type JobCategoryPartial = Pick<
  Database["public"]["Tables"]["job_categories"]["Row"],
  "id" | "name" | "slug"
>;
type OrganizationPartial = Pick<
  Database["public"]["Tables"]["organizations"]["Row"],
  "id" | "name" | "slug" | "logo_url" | "verification_status"
>;

/**
 * Save a job for the current candidate.
 */
export async function saveJob(jobId: string): Promise<{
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

  // Check if user has a candidate profile
  const { data: candidateProfile } = await supabase
    .from("candidate_profiles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!candidateProfile) {
    return { success: false, error: "Create a candidate profile first to save jobs." };
  }

  // Verify job is published and not expired
  const { data: job } = await supabase
    .from("jobs")
    .select("id, status, application_deadline")
    .eq("id", jobId)
    .eq("status", "published")
    .or("application_deadline.is.null,application_deadline.gte." + new Date().toISOString().split("T")[0])
    .maybeSingle();

  if (!job) {
    return { success: false, error: "This job cannot be saved." };
  }

  const { error } = await supabase.from("saved_jobs").insert({
    candidate_user_id: user.id,
    job_id: jobId,
  });

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "You have already saved this job." };
    }
    console.error("Error saving job:", error);
    return { success: false, error: "Failed to save job" };
  }

  return { success: true };
}

/**
 * Remove a saved job.
 */
export async function unsaveJob(jobId: string): Promise<{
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
    .from("saved_jobs")
    .delete()
    .eq("candidate_user_id", user.id)
    .eq("job_id", jobId);

  if (error) {
    console.error("Error removing saved job:", error);
    return { success: false, error: "Failed to remove saved job" };
  }

  return { success: true };
}

/**
 * Get saved jobs for the current candidate.
 */
export async function getSavedJobs(): Promise<{
  savedJobs: (SavedJobRow & {
    job: JobRow & {
      category: JobCategoryPartial | null;
      organization: OrganizationPartial | null;
    };
  })[];
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { savedJobs: [] };
  }

  const { data } = await supabase
    .from("saved_jobs")
    .select(
      "*, jobs!inner(*, job_categories!inner(*), organizations!inner(id, name, slug, logo_url, verification_status))"
    )
    .eq("candidate_user_id", user.id)
    .order("created_at", { ascending: false });

  return {
    savedJobs: (data ?? []).map((saved) => ({
      ...saved,
      job: {
        ...saved.jobs,
        category: saved.jobs.job_categories,
        organization: saved.jobs.organizations,
      },
    })),
  };
}

/**
 * Check if a job is saved by the current candidate.
 */
export async function isJobSaved(jobId: string): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data } = await supabase
    .from("saved_jobs")
    .select("id")
    .eq("candidate_user_id", user.id)
    .eq("job_id", jobId)
    .maybeSingle();

  return !!data;
}