"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  archiveJob,
  closeJob,
  pauseJob,
  publishJob,
  reopenJob,
} from "@/lib/job/actions";

type JobStatus = "draft" | "published" | "paused" | "closed" | "archived";

interface JobLifecycleActionsProps {
  jobId: string;
  status: JobStatus;
  canManage: boolean;
}

type LifecycleResult = { success: boolean; error?: string };

export function JobLifecycleActions({
  jobId,
  status,
  canManage,
}: JobLifecycleActionsProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  if (!canManage) {
    return (
      <p className="text-sm text-muted-foreground">
        Your role can view this listing but cannot change its status.
      </p>
    );
  }

  const run = async (
    label: string,
    action: () => Promise<LifecycleResult>,
  ) => {
    setPending(label);
    setError(null);
    try {
      const result = await action();
      if (!result.success) {
        setError(result.error ?? "The job could not be updated.");
        return;
      }
      router.refresh();
    } catch {
      setError("The job could not be updated.");
    } finally {
      setPending(null);
    }
  };

  const actions: { label: string; action: () => Promise<LifecycleResult> }[] = [];

  if (status === "draft") {
    actions.push({ label: "Publish", action: () => publishJob(jobId) });
  }
  if (status === "published") {
    actions.push({ label: "Pause", action: () => pauseJob(jobId) });
    actions.push({ label: "Close", action: () => closeJob(jobId) });
  }
  if (status === "paused") {
    actions.push({ label: "Reopen", action: () => reopenJob(jobId) });
    actions.push({ label: "Close", action: () => closeJob(jobId) });
  }
  if (status === "closed") {
    actions.push({ label: "Archive", action: () => archiveJob(jobId) });
  }

  if (actions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        This listing is archived and has no further lifecycle actions.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        {actions.map(({ label, action }) => (
          <Button
            key={label}
            type="button"
            variant={label === "Close" || label === "Archive" ? "outline" : "default"}
            disabled={pending !== null}
            onClick={() => run(label, action)}
          >
            {pending === label ? `${label}…` : label}
          </Button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
