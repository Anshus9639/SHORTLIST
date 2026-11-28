interface JobCardProps {
  job: {
    id: string;
    title: string;
    slug: string;
    summary: string | null;
    description: string;
    category: { name: string; slug: string } | null;
    organization: {
      id: string;
      name: string;
      slug: string;
      logo_url: string | null;
      verification_status: string;
      company_size: string | null;
    } | null;
    experience_level: string;
    workplace_type: string;
    employment_type: string;
    location_city: string | null;
    location_region: string | null;
    show_compensation: boolean;
    compensation_min: number | null;
    compensation_max: number | null;
    compensation_currency: string | null;
    compensation_period: string | null;
    application_deadline: string | null;
    published_at: string | null;
  };
}

export function JobCard({ job }: JobCardProps) {
  return (
    <a href={`/jobs/${job.slug}`} className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-border bg-background/50 hover:bg-background transition-colors group">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold group-hover:text-accent transition-colors">{job.title}</h3>
          {job.organization?.verification_status === "verified" && (
            <span className="text-xs font-mono text-success" title="Verified company">✓</span>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{job.summary || job.description.slice(0, 150)}</p>

        <div className="flex flex-wrap gap-2 mt-3">
          {job.organization && (
            <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
              {job.organization.name}
            </span>
          )}
          {job.category && (
            <span className="px-2 py-0.5 rounded-full text-xs font-mono text-accent/80 bg-accent/10">
              {job.category.name}
            </span>
          )}
          <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
            {job.experience_level}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
            {job.workplace_type}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-mono text-muted-foreground bg-background border border-border">
            {job.employment_type.replace("_", " ")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
          {job.location_city && (
            <span className="flex items-center gap-1">📍 {job.location_city}{job.location_region && `, ${job.location_region}`}</span>
          )}
          {job.show_compensation && job.compensation_min && job.compensation_max && (
            <span className="font-mono text-accent">
              {job.compensation_currency || "USD"} {job.compensation_min.toLocaleString()}–{job.compensation_max.toLocaleString()} / {job.compensation_period}
            </span>
          )}
          {job.application_deadline && (
            <span className={new Date(job.application_deadline) < new Date() ? "text-error" : "text-warning"}>
              Deadline: {new Date(job.application_deadline).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      <div className="sm:w-48 sm:flex-none">
        <div className="rounded-xl border border-border bg-background/50 p-4 text-center">
          {job.organization?.logo_url ? (
            <img src={job.organization.logo_url} alt={job.organization.name} className="w-12 h-12 rounded-lg mx-auto mb-3 object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-surface mx-auto mb-3 flex items-center justify-center">
              <span className="text-2xl">🏢</span>
            </div>
          )}
          <p className="text-sm font-medium truncate">{job.organization?.name || "Company"}</p>
          <p className="text-xs text-muted-foreground">{job.organization?.company_size || "Size not specified"}</p>
        </div>
      </div>
    </a>
  );
}