"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type SkillInput = {
  skill_name: string;
  normalized_name?: string;
  proficiency?: Database["public"]["Tables"]["candidate_skills"]["Insert"]["proficiency"];
  years_experience?: string | undefined;
  is_primary?: boolean;
};

type ExperienceInput = {
  company_name: string;
  job_title: string;
  description?: string | null;
  start_date: string;
  end_date?: string | null;
  is_current?: boolean;
};

type EducationInput = {
  institution: string;
  degree?: string | null;
  field_of_study?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  description?: string | null;
};

type ProjectInput = {
  title: string;
  description?: string | null;
  technologies?: string[];
  github_url?: string | null;
  live_url?: string | null;
  is_featured?: boolean;
};

type CandidateProfileInput = {
  headline?: string | null;
  summary?: string | null;
  location?: string | null;
  country?: string | null;
  experience_level?: Database["public"]["Tables"]["candidate_profiles"]["Insert"]["experience_level"];
  availability?: Database["public"]["Tables"]["candidate_profiles"]["Insert"]["availability"];
  preferred_work_modes?: string[];
  preferred_employment_types?: string[];
  profile_visibility?: Database["public"]["Tables"]["candidate_profiles"]["Insert"]["profile_visibility"];
  skills?: SkillInput[];
  experiences?: ExperienceInput[];
  educations?: EducationInput[];
  projects?: ProjectInput[];
};

/**
 * Create or update a complete candidate profile for the current user.
 * This handles the profile record plus all related skills, experiences,
 * education, and projects in one transaction-like flow.
 */
export async function saveCandidateProfile(
  input: CandidateProfileInput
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

  // Upsert the candidate profile
  const profileData = {
    user_id: user.id,
    headline: input.headline ?? null,
    summary: input.summary ?? null,
    location: input.location ?? null,
    country: input.country ?? null,
    experience_level: input.experience_level ?? "junior",
    availability: input.availability ?? "available",
    preferred_work_modes: input.preferred_work_modes ?? [],
    preferred_employment_types: input.preferred_employment_types ?? [],
    profile_visibility: input.profile_visibility ?? "private",
  };

  const { error: profileError } = await supabase
    .from("candidate_profiles")
    .upsert(profileData, { onConflict: "user_id" });

  if (profileError) {
    console.error("Error saving candidate profile:", profileError);
    return { success: false, error: "Failed to save candidate profile" };
  }

  // Save skills (delete existing and re-insert)
  if (input.skills) {
    const { error: skillsDeleteError } = await supabase
      .from("candidate_skills")
      .delete()
      .eq("candidate_user_id", user.id);

    if (skillsDeleteError) {
      console.error("Error clearing skills:", skillsDeleteError);
      return { success: false, error: "Failed to save skills" };
    }

    if (input.skills.length > 0) {
      const skillsToInsert = input.skills.map((s) => ({
        candidate_user_id: user.id,
        skill_name: s.skill_name.trim(),
        normalized_name: s.skill_name.trim().toLowerCase(),
        proficiency: s.proficiency ?? null,
        years_experience: s.years_experience ? Number(s.years_experience) : null,
        is_primary: s.is_primary ?? false,
      }));

      const { error: skillsInsertError } = await supabase
        .from("candidate_skills")
        .insert(skillsToInsert);

      if (skillsInsertError) {
        console.error("Error inserting skills:", skillsInsertError);
        return { success: false, error: "Failed to save skills" };
      }
    }
  }

  // Save experiences
  if (input.experiences) {
    const { error: expDeleteError } = await supabase
      .from("candidate_experiences")
      .delete()
      .eq("candidate_user_id", user.id);

    if (expDeleteError) {
      console.error("Error clearing experiences:", expDeleteError);
      return { success: false, error: "Failed to save experience" };
    }

    if (input.experiences.length > 0) {
      const { error: expInsertError } = await supabase
        .from("candidate_experiences")
        .insert(
          input.experiences.map((e) => ({
            candidate_user_id: user.id,
            company_name: e.company_name.trim(),
            job_title: e.job_title.trim(),
            description: e.description ?? null,
            start_date: e.start_date,
            end_date: e.end_date ?? null,
            is_current: e.is_current ?? false,
          }))
        );

      if (expInsertError) {
        console.error("Error inserting experiences:", expInsertError);
        return { success: false, error: "Failed to save experience" };
      }
    }
  }

  // Save education
  if (input.educations) {
    const { error: eduDeleteError } = await supabase
      .from("candidate_education")
      .delete()
      .eq("candidate_user_id", user.id);

    if (eduDeleteError) {
      console.error("Error clearing education:", eduDeleteError);
      return { success: false, error: "Failed to save education" };
    }

    if (input.educations.length > 0) {
      const { error: eduInsertError } = await supabase
        .from("candidate_education")
        .insert(
          input.educations.map((e) => ({
            candidate_user_id: user.id,
            institution: e.institution.trim(),
            degree: e.degree ?? null,
            field_of_study: e.field_of_study ?? null,
            start_date: e.start_date ?? null,
            end_date: e.end_date ?? null,
            description: e.description ?? null,
          }))
        );

      if (eduInsertError) {
        console.error("Error inserting education:", eduInsertError);
        return { success: false, error: "Failed to save education" };
      }
    }
  }

  // Save projects
  if (input.projects) {
    const { error: projDeleteError } = await supabase
      .from("candidate_projects")
      .delete()
      .eq("candidate_user_id", user.id);

    if (projDeleteError) {
      console.error("Error clearing projects:", projDeleteError);
      return { success: false, error: "Failed to save projects" };
    }

    if (input.projects.length > 0) {
      const { error: projInsertError } = await supabase
        .from("candidate_projects")
        .insert(
          input.projects.map((p) => ({
            candidate_user_id: user.id,
            title: p.title.trim(),
            description: p.description ?? null,
            technologies: p.technologies ?? [],
            github_url: p.github_url ?? null,
            live_url: p.live_url ?? null,
            is_featured: p.is_featured ?? false,
          }))
        );

      if (projInsertError) {
        console.error("Error inserting projects:", projInsertError);
        return { success: false, error: "Failed to save projects" };
      }
    }
  }

  return { success: true };
}

/**
 * Get the complete candidate profile with all related records.
 */
export async function getFullCandidateProfile(): Promise<{
  profile: Database["public"]["Tables"]["candidate_profiles"]["Row"] | null;
  skills: Database["public"]["Tables"]["candidate_skills"]["Row"][];
  experiences: Database["public"]["Tables"]["candidate_experiences"]["Row"][];
  educations: Database["public"]["Tables"]["candidate_education"]["Row"][];
  projects: Database["public"]["Tables"]["candidate_projects"]["Row"][];
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      profile: null,
      skills: [],
      experiences: [],
      educations: [],
      projects: [],
    };
  }

  const [profileResult, skillsResult, experiencesResult, educationsResult, projectsResult] =
    await Promise.all([
      supabase
        .from("candidate_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("candidate_skills")
        .select("*")
        .eq("candidate_user_id", user.id)
        .order("is_primary", { ascending: false }),
      supabase
        .from("candidate_experiences")
        .select("*")
        .eq("candidate_user_id", user.id)
        .order("start_date", { ascending: false }),
      supabase
        .from("candidate_education")
        .select("*")
        .eq("candidate_user_id", user.id)
        .order("start_date", { ascending: false }),
      supabase
        .from("candidate_projects")
        .select("*")
        .eq("candidate_user_id", user.id)
        .order("is_featured", { ascending: false }),
    ]);

  return {
    profile: profileResult.data ?? null,
    skills: skillsResult.data ?? [],
    experiences: experiencesResult.data ?? [],
    educations: educationsResult.data ?? [],
    projects: projectsResult.data ?? [],
  };
}

/**
 * Check if the current user has a candidate profile.
 */
export async function hasCandidateProfile(): Promise<boolean> {
  const { profile } = await getFullCandidateProfile();
  return profile !== null;
}