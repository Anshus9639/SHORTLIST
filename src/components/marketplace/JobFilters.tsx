"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Filter, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export type JobFilterParams = Record<string, string>;

interface JobFiltersProps {
  categories: { id: string; name: string; slug: string }[];
  initialParams: JobFilterParams;
}

export function JobFilters({ categories, initialParams }: JobFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = React.useTransition();
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);
  const activeQuery = initialParams.q ?? "";

  const navigate = (next: JobFilterParams) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
    }
    params.delete("page");
    const search = params.toString();
    startTransition(() => {
      router.replace(search ? `${pathname}?${search}` : pathname);
    });
  };

  const handleChange = (key: string, value: string) => {
    const next = { ...initialParams };
    if (value) {
      next[key] = value;
    } else {
      delete next[key];
    }
    navigate(next);
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("q");
    handleChange("q", typeof value === "string" ? value.trim() : "");
  };

  const handleClearAll = () => {
    setMobileFiltersOpen(false);
    startTransition(() => router.replace(pathname));
  };

  const activeFilterCount = Object.keys(initialParams).filter(
    (key) => key !== "page",
  ).length;
  const hasActiveFilters = activeFilterCount > 0;

  const renderFilterControls = (prefix: string) => (
    <>
      <div className="space-y-2">
        <label
          htmlFor={`${prefix}-category`}
          className="block text-xs font-mono text-muted-foreground uppercase"
        >
          Category
        </label>
        <Select
          id={`${prefix}-category`}
          value={initialParams.category || ""}
          onValueChange={(value) => handleChange("category", value)}
          className="w-full"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label
            htmlFor={`${prefix}-experience`}
            className="block text-xs font-mono text-muted-foreground uppercase"
          >
            Experience
          </label>
          <Select
            id={`${prefix}-experience`}
            value={initialParams.experience || ""}
            onValueChange={(value) => handleChange("experience", value)}
            className="w-full"
          >
            <option value="">All levels</option>
            <option value="fresher">Fresher</option>
            <option value="entry">Entry</option>
            <option value="junior">Junior</option>
            <option value="mid">Mid</option>
            <option value="senior">Senior</option>
            <option value="lead">Lead</option>
          </Select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`${prefix}-workplace`}
            className="block text-xs font-mono text-muted-foreground uppercase"
          >
            Workplace
          </label>
          <Select
            id={`${prefix}-workplace`}
            value={initialParams.workplace || ""}
            onValueChange={(value) => handleChange("workplace", value)}
            className="w-full"
          >
            <option value="">All types</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label
            htmlFor={`${prefix}-employment`}
            className="block text-xs font-mono text-muted-foreground uppercase"
          >
            Employment
          </label>
          <Select
            id={`${prefix}-employment`}
            value={initialParams.employment || ""}
            onValueChange={(value) => handleChange("employment", value)}
            className="w-full"
          >
            <option value="">All types</option>
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="freelance">Freelance</option>
          </Select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`${prefix}-sort`}
            className="block text-xs font-mono text-muted-foreground uppercase"
          >
            Sort by
          </label>
          <Select
            id={`${prefix}-sort`}
            value={initialParams.sort || "recent"}
            onValueChange={(value) => handleChange("sort", value)}
            className="w-full"
          >
            <option value="recent">Most recent</option>
            <option value="compensation_desc">Highest pay</option>
            <option value="compensation_asc">Lowest pay</option>
          </Select>
        </div>
      </div>
    </>
  );

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            key={activeQuery}
            name="q"
            defaultValue={activeQuery}
            className="pl-10 w-full"
            placeholder="Search jobs by keyword, skill, or company..."
            aria-label="Search jobs"
          />
        </div>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Searching…" : "Search"}
        </Button>
      </form>

      <div className="hidden md:flex flex-wrap items-end gap-4">
        {renderFilterControls("desktop")}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearAll}>
            <X className="w-4 h-4 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      <div className="md:hidden">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <Filter className="w-4 h-4 mr-2" />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-1 rounded bg-accent/20 px-1.5 py-0.5 font-mono text-[10px] text-accent">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm overflow-y-auto border-l border-border bg-background p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">Filters</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="space-y-6">
              {renderFilterControls("mobile")}
              {hasActiveFilters && (
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={handleClearAll}
                >
                  Clear all filters
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
