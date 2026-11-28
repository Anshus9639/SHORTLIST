"use client";

import * as React from "react";
import { redirect } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { AuthAlert } from "@/components/shared/auth-alert";
import { saveCandidateProfile } from "@/lib/candidate/actions";
import {
  candidateSkillSchema,
  candidateSkillFormDefaults,
  candidateExperienceSchema,
  candidateExperienceFormDefaults,
  candidateEducationSchema,
  candidateEducationFormDefaults,
  candidateProjectSchema,
  candidateProjectFormDefaults,
} from "@/lib/validation/identity";

type SkillFormValues = z.infer<typeof candidateSkillSchema>;
type ExperienceFormValues = z.infer<typeof candidateExperienceSchema>;
type EducationFormValues = z.infer<typeof candidateEducationSchema>;
type ProjectFormValues = z.infer<typeof candidateProjectSchema>;

const sections = [
  { id: "personal", title: "Personal introduction" },
  { id: "background", title: "Technical background" },
  { id: "skills", title: "Technical skills" },
  { id: "education", title: "Education" },
  { id: "experience", title: "Experience" },
  { id: "projects", title: "Projects" },
] as const;

export function CandidateOnboardingForm() {
  const [activeSection, setActiveSection] = React.useState("personal");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const skillForm = useForm<SkillFormValues>({
    resolver: zodResolver(candidateSkillSchema),
    defaultValues: candidateSkillFormDefaults,
  });

  const experienceForm = useForm<ExperienceFormValues>({
    resolver: zodResolver(candidateExperienceSchema),
    defaultValues: candidateExperienceFormDefaults,
  });

  const educationForm = useForm<EducationFormValues>({
    resolver: zodResolver(candidateEducationSchema),
    defaultValues: candidateEducationFormDefaults,
  });

  const projectForm = useForm<ProjectFormValues>({
    resolver: zodResolver(candidateProjectSchema),
    defaultValues: candidateProjectFormDefaults,
  });

  const [skills, setSkills] = React.useState<SkillFormValues[]>([]);
  const [experiences, setExperiences] = React.useState<ExperienceFormValues[]>([]);
  const [educations, setEducations] = React.useState<EducationFormValues[]>([]);
  const [projects, setProjects] = React.useState<ProjectFormValues[]>([]);

  const [headline, setHeadline] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [country, setCountry] = React.useState("");
  const [experienceLevel, setExperienceLevel] = React.useState<"fresher" | "entry" | "junior" | "mid" | "senior" | "lead">("junior");
  const [availability, setAvailability] = React.useState<"available" | "employed_open_to_opportunities" | "not_available">("available");

  const addSkill = (values: SkillFormValues) => {
    setSkills((prev) => [...prev, values]);
    skillForm.reset(candidateSkillFormDefaults);
  };

  const removeSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== index));
  };

  const addExperience = (values: ExperienceFormValues) => {
    setExperiences((prev) => [...prev, values]);
    experienceForm.reset(candidateExperienceFormDefaults);
  };

  const removeExperience = (index: number) => {
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  };

  const addEducation = (values: EducationFormValues) => {
    setEducations((prev) => [...prev, values]);
    educationForm.reset(candidateEducationFormDefaults);
  };

  const removeEducation = (index: number) => {
    setEducations((prev) => prev.filter((_, i) => i !== index));
  };

  const addProject = (values: ProjectFormValues) => {
    setProjects((prev) => [...prev, values]);
    projectForm.reset(candidateProjectFormDefaults);
  };

  const removeProject = (index: number) => {
    setProjects((prev) => prev.filter((_, i) => i !== index));
  };

  const currentSectionIndex = sections.findIndex((s) => s.id === activeSection);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await saveCandidateProfile({
        headline,
        summary,
        location,
        country,
        experience_level: experienceLevel,
        availability,
        skills,
        experiences,
        educations,
        projects,
      });

      if (!result.success) {
        setError(result.error || "Failed to save profile");
        setIsSubmitting(false);
        return;
      }

      redirect("/candidate/profile");
    } catch {
      setError("An unexpected error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <AuthAlert>{error}</AuthAlert>}

      <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground uppercase mb-8">
        {sections.map((section, index) => (
          <div
            key={section.id}
            className={`flex items-center gap-1.5 ${
              activeSection === section.id
                ? "text-accent font-semibold"
                : "text-muted-foreground"
            }`}
          >
            <span className={`size-6 rounded-full flex items-center justify-center ${
              activeSection === section.id
                ? "bg-accent text-background"
                : index < currentSectionIndex
                  ? "bg-border text-foreground"
                  : "bg-transparent border border-border"
            }`}>
              {index + 1}
            </span>
            {index < sections.length - 1 && (
              <span className={`w-2 h-0.5 ${
                index < currentSectionIndex
                  ? "bg-border"
                  : "bg-border/30"
              }`} />
            )}
            <span className="hidden sm:inline">{section.title}</span>
          </div>
        ))}
      </div>

      <div className="space-y-8">
        {activeSection === "personal" && (
          <PersonalSection
            headline={headline}
            setHeadline={setHeadline}
            summary={summary}
            setSummary={setSummary}
            location={location}
            setLocation={setLocation}
            country={country}
            setCountry={setCountry}
          />
        )}
        {activeSection === "background" && (
          <BackgroundSection
            experienceLevel={experienceLevel}
            setExperienceLevel={setExperienceLevel}
            availability={availability}
            setAvailability={setAvailability}
          />
        )}
        {activeSection === "skills" && (
          <SkillsSection skillForm={skillForm} skills={skills} onAdd={addSkill} onRemove={removeSkill} />
        )}
        {activeSection === "education" && (
          <EducationSection educationForm={educationForm} educations={educations} onAdd={addEducation} onRemove={removeEducation} />
        )}
        {activeSection === "experience" && (
          <ExperienceSection experienceForm={experienceForm} experiences={experiences} onAdd={addExperience} onRemove={removeExperience} />
        )}
        {activeSection === "projects" && (
          <ProjectsSection projectForm={projectForm} projects={projects} onAdd={addProject} onRemove={removeProject} />
        )}
      </div>

      <div className="flex justify-between items-center pt-6 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          disabled={currentSectionIndex === 0 || isSubmitting}
          onClick={() =>
            setActiveSection(sections[currentSectionIndex - 1].id)
          }
        >
          Back
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin size-4 mr-2" /> Saving…
            </>
          ) : currentSectionIndex === sections.length - 1 ? (
            "Complete profile"
          ) : (
            "Continue"
          )}
        </Button>
      </div>
    </form>
  );
}

function PersonalSection({
  headline,
  setHeadline,
  summary,
  setSummary,
  location,
  setLocation,
  country,
  setCountry,
}: {
  headline: string;
  setHeadline: React.Dispatch<React.SetStateAction<string>>;
  summary: string;
  setSummary: React.Dispatch<React.SetStateAction<string>>;
  location: string;
  setLocation: React.Dispatch<React.SetStateAction<string>>;
  country: string;
  setCountry: React.Dispatch<React.SetStateAction<string>>;
}) {
  return (
    <Card className="p-8 space-y-6">
      <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Section 1 of 6</h2>
      <h3 className="text-lg font-semibold">Personal introduction</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="headline" label="Professional headline">
          <Input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Software Engineer · React & TypeScript"
          />
        </FormField>
        <FormField id="location" label="Location">
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="San Francisco, CA"
          />
        </FormField>
      </div>
      <FormField id="summary" label="Summary">
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="flex w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
          rows={4}
          placeholder="Tell us about your craft and what you're looking for…"
        />
      </FormField>
      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="country" label="Country">
          <Input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="United States"
          />
        </FormField>
      </div>
    </Card>
  );
}

function BackgroundSection({
  experienceLevel,
  setExperienceLevel,
  availability,
  setAvailability,
}: {
  experienceLevel: "fresher" | "entry" | "junior" | "mid" | "senior" | "lead";
  setExperienceLevel: React.Dispatch<React.SetStateAction<"fresher" | "entry" | "junior" | "mid" | "senior" | "lead">>;
  availability: "available" | "employed_open_to_opportunities" | "not_available";
  setAvailability: React.Dispatch<React.SetStateAction<"available" | "employed_open_to_opportunities" | "not_available">>;
}) {
  return (
    <Card className="p-8 space-y-6">
      <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Section 2 of 6</h2>
      <h3 className="text-lg font-semibold">Technical background</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Experience level</label>
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value as "fresher" | "entry" | "junior" | "mid" | "senior" | "lead")}
            className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            <option value="fresher">Fresher</option>
            <option value="entry">Entry</option>
            <option value="junior">Junior</option>
            <option value="mid">Mid</option>
            <option value="senior">Senior</option>
            <option value="lead">Lead</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Availability</label>
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value as "available" | "employed_open_to_opportunities" | "not_available")}
            className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
          >
            <option value="available">Available</option>
            <option value="employed_open_to_opportunities">Employed, open to opportunities</option>
            <option value="not_available">Not available</option>
          </select>
        </div>
      </div>
    </Card>
  );
}

function SkillsSection({
  skillForm,
  skills,
  onAdd,
  onRemove,
}: {
  skillForm: ReturnType<typeof useForm<SkillFormValues>>;
  skills: SkillFormValues[];
  onAdd: (values: SkillFormValues) => void;
  onRemove: (index: number) => void;
}) {
  const { errors } = skillForm.formState;

  return (
    <Card className="p-8 space-y-6">
      <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Section 3 of 6</h2>
      <h3 className="text-lg font-semibold">Technical skills</h3>
      <div className="space-y-4">
        {skills.map((skill, index) => (
          <div key={index} className="flex gap-3 items-start">
            <span className="mt-1 w-4 shrink-0 font-mono text-[11px] text-muted-foreground">
              {index + 1}
            </span>
            <div className="flex-1 space-y-2">
              <FormField
                id={`skill_name_${index}`}
                label="Skill name"
              >
                <Input
                  value={skill.skill_name}
                  onChange={(e) => {
                    skillForm.setValue("skill_name", e.target.value);
                  }}
                  placeholder="e.g. TypeScript"
                />
              </FormField>
              <div className="grid gap-3 md:grid-cols-3">
                <FormField id={`proficiency_${index}`} label="Proficiency">
                  <select
                    value={skill.proficiency}
                    onChange={(e) => skillForm.setValue("proficiency", e.target.value as "beginner" | "intermediate" | "advanced" | "expert")}
                    className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </FormField>
                <FormField id={`years_experience_${index}`} label="Years">
                  <Input
                    value={skill.years_experience}
                    onChange={(e) => skillForm.setValue("years_experience", e.target.value)}
                    placeholder="e.g. 3"
                    type="number"
                  />
                </FormField>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    className="w-full rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="flex gap-3 items-start">
          <span className="mt-1 w-4 shrink-0 font-mono text-[11px] text-muted-foreground">
            +
          </span>
          <div className="flex-1 space-y-2">
            <FormField id="skill_name_new" label="Skill name" error={errors.skill_name?.message}>
              <Input
                {...skillForm.register("skill_name")}
                placeholder="e.g. TypeScript"
              />
            </FormField>
            <button
              type="button"
              onClick={() => {
                if (skillForm.formState.isValid) {
                  onAdd(skillForm.getValues() as SkillFormValues);
                }
              }}
              className="w-full rounded-sm text-xs font-semibold text-accent transition-colors outline-none hover:text-accent/80 focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              Add skill
            </button>
          </div>
        </div>
      </div>
      {skills.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {skills.length} skill{skills.length !== 1 ? "s" : ""} added
        </p>
      )}
    </Card>
  );
}

function EducationSection({
  educationForm,
  educations,
  onAdd,
  onRemove,
}: {
  educationForm: ReturnType<typeof useForm<EducationFormValues>>;
  educations: EducationFormValues[];
  onAdd: (values: EducationFormValues) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <Card className="p-8 space-y-6">
      <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Section 4 of 6</h2>
      <h3 className="text-lg font-semibold">Education</h3>
      <div className="space-y-4">
        {educations.map((edu, index) => (
          <div key={index} className="flex gap-3 items-start">
            <span className="mt-1 w-4 shrink-0 font-mono text-[11px] text-muted-foreground">
              {index + 1}
            </span>
            <div className="flex-1 space-y-2">
              <div className="grid gap-3 md:grid-cols-3">
                <FormField id={`institution_${index}`} label="Institution">
                  <Input placeholder="e.g. Stanford University" />
                </FormField>
                <FormField id={`degree_${index}`} label="Degree">
                  <Input placeholder="e.g. B.S. Computer Science" />
                </FormField>
                <FormField id={`field_of_study_${index}`} label="Field of study">
                  <Input placeholder="e.g. Computer Science" />
                </FormField>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <FormField id={`start_date_${index}`} label="Start date">
                  <Input type="date" />
                </FormField>
                <FormField id={`end_date_${index}`} label="End date">
                  <Input type="date" />
                </FormField>
              </div>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="w-full rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            if (educationForm.formState.isValid) {
              onAdd(educationForm.getValues() as EducationFormValues);
            }
          }}
          className="w-full rounded-sm text-xs font-semibold text-accent transition-colors outline-none hover:text-accent/80 focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          Add education
        </button>
      </div>
      {educations.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {educations.length} education record{educations.length !== 1 ? "s" : ""} added
        </p>
      )}
    </Card>
  );
}

function ExperienceSection({
  experienceForm,
  experiences,
  onAdd,
  onRemove,
}: {
  experienceForm: ReturnType<typeof useForm<ExperienceFormValues>>;
  experiences: ExperienceFormValues[];
  onAdd: (values: ExperienceFormValues) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <Card className="p-8 space-y-6">
      <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Section 5 of 6</h2>
      <h3 className="text-lg font-semibold">Experience</h3>
      <div className="space-y-4">
        {experiences.map((exp, index) => (
          <div key={index} className="flex gap-3 items-start">
            <span className="mt-1 w-4 shrink-0 font-mono text-[11px] text-muted-foreground">
              {index + 1}
            </span>
            <div className="flex-1 space-y-2">
              <div className="grid gap-3 md:grid-cols-3">
                <FormField id={`company_name_${index}`} label="Company">
                  <Input placeholder="e.g. Acme Corp" />
                </FormField>
                <FormField id={`job_title_${index}`} label="Job title">
                  <Input placeholder="e.g. Software Engineer" />
                </FormField>
                <div className="flex items-end">
                  <label className="mt-7.5 text-xs font-mono text-muted-foreground uppercase tracking-wider">
                    Current position
                  </label>
                  <input
                    type="checkbox"
                    className="size-4 rounded border-border text-accent ring-offset-background focus-visible:ring-ring/70"
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <FormField id={`start_date_${index}`} label="Start date">
                  <Input type="date" />
                </FormField>
                <FormField id={`end_date_${index}`} label="End date">
                  <Input type="date" />
                </FormField>
              </div>
              <FormField id={`description_${index}`} label="Description">
                <textarea rows={3} className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70" />
              </FormField>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="w-full rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            if (experienceForm.formState.isValid) {
              onAdd(experienceForm.getValues() as ExperienceFormValues);
            }
          }}
          className="w-full rounded-sm text-xs font-semibold text-accent transition-colors outline-none hover:text-accent/80 focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          Add experience
        </button>
      </div>
      {experiences.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {experiences.length} experience record{experiences.length !== 1 ? "s" : ""} added
        </p>
      )}
    </Card>
  );
}

function ProjectsSection({
  projectForm,
  projects,
  onAdd,
  onRemove,
}: {
  projectForm: ReturnType<typeof useForm<ProjectFormValues>>;
  projects: ProjectFormValues[];
  onAdd: (values: ProjectFormValues) => void;
  onRemove: (index: number) => void;
}) {
  return (
    <Card className="p-8 space-y-6">
      <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Section 6 of 6</h2>
      <h3 className="text-lg font-semibold">Projects</h3>
      <div className="space-y-4">
        {projects.map((proj, index) => (
          <div key={index} className="flex gap-3 items-start">
            <span className="mt-1 w-4 shrink-0 font-mono text-[11px] text-muted-foreground">
              {index + 1}
            </span>
            <div className="flex-1 space-y-2">
              <FormField id={`title_${index}`} label="Project title">
                <Input placeholder="e.g. E-commerce Platform" />
              </FormField>
              <FormField id={`description_${index}`} label="Description">
                <textarea rows={3} className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70" />
              </FormField>
              <FormField id={`technologies_${index}`} label="Technologies">
                <Input placeholder="e.g. React, Node.js, PostgreSQL" />
              </FormField>
              <div className="grid gap-3 md:grid-cols-2">
                <FormField id={`github_url_${index}`} label="GitHub URL">
                  <Input placeholder="https://github.com/user/repo" />
                </FormField>
                <FormField id={`live_url_${index}`} label="Live URL">
                  <Input placeholder="https://app.example.com" />
                </FormField>
              </div>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="w-full rounded-sm text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => {
            if (projectForm.formState.isValid) {
              onAdd(projectForm.getValues() as ProjectFormValues);
            }
          }}
          className="w-full rounded-sm text-xs font-semibold text-accent transition-colors outline-none hover:text-accent/80 focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          Add project
        </button>
      </div>
      {projects.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {projects.length} project{projects.length !== 1 ? "s" : ""} added
        </p>
      )}
    </Card>
  );
}