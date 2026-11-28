interface SkillTagProps {
  skill: string;
  requirement?: "required" | "preferred";
  size?: "sm" | "md";
}

export function SkillTag({ skill, requirement = "required", size = "md" }: SkillTagProps) {
  const baseClasses = "inline-flex items-center gap-1 font-mono";
  const sizeClasses = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2 py-0.5",
  };
  const variantClasses = {
    required: "border-border bg-background text-foreground",
    preferred: "border-muted-foreground/30 bg-muted-foreground/10 text-muted-foreground",
  };

  return (
    <span className={`${baseClasses} rounded-full border px-2 py-0.5 ${sizeClasses[size]} ${variantClasses[requirement]}`}>
      {skill}
      {requirement === "required" && <span className="text-[9px] text-accent">*</span>}
    </span>
  );
}