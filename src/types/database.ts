export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type CandidateProfile = {
  user_id: string;
  headline: string | null;
  summary: string | null;
  location: string | null;
  country: string | null;
  experience_level: 'fresher' | 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
  availability: 'available' | 'employed_open_to_opportunities' | 'not_available';
  preferred_work_modes: string[];
  preferred_employment_types: string[];
  profile_visibility: 'private' | 'public';
  created_at: string;
  updated_at: string;
};

export type CandidateSkill = {
  id: string;
  candidate_user_id: string;
  skill_name: string;
  normalized_name: string;
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
  years_experience: number | null;
  is_primary: boolean;
  created_at: string;
};

export type CandidateExperience = {
  id: string;
  candidate_user_id: string;
  company_name: string;
  job_title: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  created_at: string;
  updated_at: string;
};

export type CandidateEducation = {
  id: string;
  candidate_user_id: string;
  institution: string;
  degree: string | null;
  field_of_study: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type CandidateProject = {
  id: string;
  candidate_user_id: string;
  title: string;
  description: string | null;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  description: string | null;
  logo_url: string | null;
  industry: string | null;
  company_size: '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+' | null;
  headquarters: string | null;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type OrganizationMember = {
  id: string;
  organization_id: string;
  user_id: string;
  role: 'owner' | 'recruiter' | 'hiring_manager';
  status: 'active' | 'invited' | 'suspended';
  created_at: string;
};

export type JobCategory = {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Job = {
  id: string;
  organization_id: string;
  created_by: string;
  category_id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  employment_type: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
  workplace_type: 'remote' | 'hybrid' | 'onsite';
  experience_level: 'fresher' | 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
  min_experience_years: number | null;
  max_experience_years: number | null;
  location_city: string | null;
  location_region: string | null;
  country_code: string | null;
  remote_scope: 'location_specific' | 'country' | 'selected_countries' | 'worldwide' | null;
  eligible_country_codes: string[];
  compensation_min: number | null;
  compensation_max: number | null;
  compensation_currency: string | null;
  compensation_period: 'hourly' | 'weekly' | 'monthly' | 'yearly' | 'fixed_contract' | null;
  show_compensation: boolean;
  openings: number;
  application_deadline: string | null;
  status: 'draft' | 'published' | 'paused' | 'closed' | 'archived';
  published_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  search_vector: string | null;
};

export type JobSkill = {
  id: string;
  job_id: string;
  skill_name: string;
  normalized_name: string;
  requirement_type: 'required' | 'preferred';
  created_at: string;
};

export type SavedJob = {
  id: string;
  candidate_user_id: string;
  job_id: string;
  created_at: string;
};

/**
 * Database contract for Milestone 3.
 * Includes candidate profiles, skills, experience, education, projects,
 * organizations, organization members, job categories, jobs, job skills, and saved jobs.
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      candidate_profiles: {
        Row: CandidateProfile;
        Insert: {
          user_id: string;
          headline?: string | null;
          summary?: string | null;
          location?: string | null;
          country?: string | null;
          experience_level?: 'fresher' | 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
          availability?: 'available' | 'employed_open_to_opportunities' | 'not_available';
          preferred_work_modes?: string[];
          preferred_employment_types?: string[];
          profile_visibility?: 'private' | 'public';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          headline?: string | null;
          summary?: string | null;
          location?: string | null;
          country?: string | null;
          experience_level?: 'fresher' | 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
          availability?: 'available' | 'employed_open_to_opportunities' | 'not_available';
          preferred_work_modes?: string[];
          preferred_employment_types?: string[];
          profile_visibility?: 'private' | 'public';
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "candidate_profiles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      candidate_skills: {
        Row: CandidateSkill;
        Insert: {
          id?: string;
          candidate_user_id: string;
          skill_name: string;
          normalized_name: string;
          proficiency?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
          years_experience?: number | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          candidate_user_id?: string;
          skill_name?: string;
          normalized_name?: string;
          proficiency?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | null;
          years_experience?: number | null;
          is_primary?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "candidate_skills_candidate_user_id_fkey";
            columns: ["candidate_user_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          }
        ];
      };
      candidate_experiences: {
        Row: CandidateExperience;
        Insert: {
          id?: string;
          candidate_user_id: string;
          company_name: string;
          job_title: string;
          description?: string | null;
          start_date: string;
          end_date?: string | null;
          is_current?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          candidate_user_id?: string;
          company_name?: string;
          job_title?: string;
          description?: string | null;
          start_date?: string;
          end_date?: string | null;
          is_current?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "candidate_experiences_candidate_user_id_fkey";
            columns: ["candidate_user_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          }
        ];
      };
      candidate_education: {
        Row: CandidateEducation;
        Insert: {
          id?: string;
          candidate_user_id: string;
          institution: string;
          degree?: string | null;
          field_of_study?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          candidate_user_id?: string;
          institution?: string;
          degree?: string | null;
          field_of_study?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          description?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "candidate_education_candidate_user_id_fkey";
            columns: ["candidate_user_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          }
        ];
      };
      candidate_projects: {
        Row: CandidateProject;
        Insert: {
          id?: string;
          candidate_user_id: string;
          title: string;
          description?: string | null;
          technologies?: string[];
          github_url?: string | null;
          live_url?: string | null;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          candidate_user_id?: string;
          title?: string;
          description?: string | null;
          technologies?: string[];
          github_url?: string | null;
          live_url?: string | null;
          is_featured?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "candidate_projects_candidate_user_id_fkey";
            columns: ["candidate_user_id"];
            isOneToOne: false;
            referencedRelation: "candidate_profiles";
            referencedColumns: ["user_id"];
          }
        ];
      };
      organizations: {
        Row: Organization;
        Insert: {
          id?: string;
          name: string;
          slug: string;
          website?: string | null;
          description?: string | null;
          logo_url?: string | null;
          industry?: string | null;
          company_size?: '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+' | null;
          headquarters?: string | null;
          verification_status?: 'unverified' | 'pending' | 'verified' | 'rejected';
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          website?: string | null;
          description?: string | null;
          logo_url?: string | null;
          industry?: string | null;
          company_size?: '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+' | null;
          headquarters?: string | null;
          verification_status?: 'unverified' | 'pending' | 'verified' | 'rejected';
          created_by?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organizations_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      organization_members: {
        Row: OrganizationMember;
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          role?: 'owner' | 'recruiter' | 'hiring_manager';
          status?: 'active' | 'invited' | 'suspended';
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          user_id?: string;
          role?: 'owner' | 'recruiter' | 'hiring_manager';
          status?: 'active' | 'invited' | 'suspended';
        };
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "organization_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      job_categories: {
        Row: JobCategory;
        Insert: {
          id?: string;
          parent_id?: string | null;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          parent_id?: string | null;
          name?: string;
          slug?: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "job_categories_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "job_categories";
            referencedColumns: ["id"];
          }
        ];
      };
      jobs: {
        Row: Job;
        Insert: {
          id?: string;
          organization_id: string;
          created_by: string;
          category_id: string;
          title: string;
          slug: string;
          summary?: string | null;
          description: string;
          responsibilities?: string[];
          qualifications?: string[];
          employment_type: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
          workplace_type: 'remote' | 'hybrid' | 'onsite';
          experience_level: 'fresher' | 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
          min_experience_years?: number | null;
          max_experience_years?: number | null;
          location_city?: string | null;
          location_region?: string | null;
          country_code?: string | null;
          remote_scope?: 'location_specific' | 'country' | 'selected_countries' | 'worldwide' | null;
          eligible_country_codes?: string[];
          compensation_min?: number | null;
          compensation_max?: number | null;
          compensation_currency?: string | null;
          compensation_period?: 'hourly' | 'weekly' | 'monthly' | 'yearly' | 'fixed_contract' | null;
          show_compensation?: boolean;
          openings?: number;
          application_deadline?: string | null;
          status?: 'draft' | 'published' | 'paused' | 'closed' | 'archived';
          published_at?: string | null;
          closed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          search_vector?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string;
          created_by?: string;
          category_id?: string;
          title?: string;
          slug?: string;
          summary?: string | null;
          description?: string;
          responsibilities?: string[];
          qualifications?: string[];
          employment_type?: 'full_time' | 'part_time' | 'contract' | 'internship' | 'freelance';
          workplace_type?: 'remote' | 'hybrid' | 'onsite';
          experience_level?: 'fresher' | 'entry' | 'junior' | 'mid' | 'senior' | 'lead';
          min_experience_years?: number | null;
          max_experience_years?: number | null;
          location_city?: string | null;
          location_region?: string | null;
          country_code?: string | null;
          remote_scope?: 'location_specific' | 'country' | 'selected_countries' | 'worldwide' | null;
          eligible_country_codes?: string[];
          compensation_min?: number | null;
          compensation_max?: number | null;
          compensation_currency?: string | null;
          compensation_period?: 'hourly' | 'weekly' | 'monthly' | 'yearly' | 'fixed_contract' | null;
          show_compensation?: boolean;
          openings?: number;
          application_deadline?: string | null;
          status?: 'draft' | 'published' | 'paused' | 'closed' | 'archived';
          published_at?: string | null;
          closed_at?: string | null;
          updated_at?: string;
          search_vector?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "job_categories";
            referencedColumns: ["id"];
          }
        ];
      };
      job_skills: {
        Row: JobSkill;
        Insert: {
          id?: string;
          job_id: string;
          skill_name: string;
          normalized_name: string;
          requirement_type: 'required' | 'preferred';
          created_at?: string;
        };
        Update: {
          id?: string;
          job_id?: string;
          skill_name?: string;
          normalized_name?: string;
          requirement_type?: 'required' | 'preferred';
        };
        Relationships: [
          {
            foreignKeyName: "job_skills_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false,
            referencedRelation: "jobs",
            referencedColumns: ["id"],
          }
        ];
      };
      saved_jobs: {
        Row: SavedJob;
        Insert: {
          id?: string;
          candidate_user_id: string;
          job_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          candidate_user_id?: string;
          job_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "saved_jobs_candidate_user_id_fkey";
            columns: ["candidate_user_id"],
            isOneToOne: false,
            referencedRelation: "candidate_profiles",
            referencedColumns: ["user_id"],
          },
          {
            foreignKeyName: "saved_jobs_job_id_fkey",
            columns: ["job_id"],
            isOneToOne: false,
            referencedRelation: "jobs",
            referencedColumns: ["id"],
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_organization: {
        Args: {
          p_name: string;
          p_slug: string;
          p_website?: string | null;
          p_description?: string | null;
          p_industry?: string | null;
          p_company_size?: string | null;
          p_headquarters?: string | null;
          p_logo_url?: string | null;
        };
        Returns: string;
      };
      is_organization_owner: {
        Args: {
          p_organization_id: string;
        };
        Returns: boolean;
      };
      can_manage_organization_jobs: {
        Args: {
          p_organization_id: string;
        };
        Returns: boolean;
      };
      publish_job: {
        Args: {
          p_job_id: string;
        };
        Returns: void;
      };
      pause_job: {
        Args: {
          p_job_id: string;
        };
        Returns: void;
      };
      close_job: {
        Args: {
          p_job_id: string;
        };
        Returns: void;
      };
      archive_job: {
        Args: {
          p_job_id: string;
        };
        Returns: void;
      };
      reopen_job: {
        Args: {
          p_job_id: string;
        };
        Returns: void;
      };
      set_updated_at: {
        Args: Record<string, never>;
        Returns: unknown;
      };
      handle_new_user: {
        Args: Record<string, never>;
        Returns: unknown;
      };
      prevent_org_protected_column_update: {
        Args: Record<string, never>;
        Returns: unknown;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};