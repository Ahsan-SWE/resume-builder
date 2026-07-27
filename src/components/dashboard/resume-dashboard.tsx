"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import {
  DEFAULT_RESUME_TEMPLATE,
  DEFAULT_RESUME_TITLE,
  RESUME_TEMPLATE_KEYS,
  type ResumeTemplateKey,
} from "@/lib/resumes/constants";
import type { ResumeCardDTO, ResumeSnapshotDTO } from "@/lib/resumes/types";

type ResumeDashboardProps = {
  activeResumes: ResumeCardDTO[];
  deletedResumes: ResumeCardDTO[];
};

type ApiEnvelope<T> = {
  data: T;
};

type DialogState =
  | { type: "closed" }
  | { type: "create" }
  | { type: "rename"; resume: ResumeCardDTO }
  | { type: "delete"; resume: ResumeCardDTO };

const templateLabels: Record<ResumeTemplateKey, string> = {
  classic: "Classic",
  modern: "Modern",
  minimal: "Minimal",
  professional: "Professional",
  executive: "Executive",
  compact: "Compact",
  elegant: "Elegant",
  technical: "Technical",
  sidebar: "Sidebar",
  creative: "Creative",
};

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

async function readApiResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as
    ApiEnvelope<T> | { error?: { message?: string } };

  if (!response.ok || !("data" in payload)) {
    throw new Error(
      "error" in payload && payload.error?.message
        ? payload.error.message
        : "The request could not be completed.",
    );
  }

  return payload.data;
}

export function ResumeDashboard({ activeResumes, deletedResumes }: ResumeDashboardProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [dialog, setDialog] = useState<DialogState>({ type: "closed" });
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<string>();

  const dialogTitle = useMemo(() => {
    if (dialog.type === "create") {
      return "Create a resume";
    }

    if (dialog.type === "rename") {
      return "Rename resume";
    }

    if (dialog.type === "delete") {
      return "Move resume to trash";
    }

    return "";
  }, [dialog]);

  async function createResume(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const resume = await readApiResponse<ResumeSnapshotDTO>(
        await fetch("/api/v1/resumes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: formData.get("title"),
            templateKey: formData.get("templateKey"),
          }),
        }),
      );

      showToast({
        title: "Resume created",
        description: "Your new resume is ready to edit.",
        tone: "success",
      });
      setDialog({ type: "closed" });
      router.push(`/dashboard/resumes/${resume.id}/edit` as Route);
      router.refresh();
    } catch (error) {
      showToast({
        title: "Resume could not be created",
        description: error instanceof Error ? error.message : undefined,
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function renameResume(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (dialog.type !== "rename") {
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);

      await readApiResponse<ResumeSnapshotDTO>(
        await fetch(`/api/v1/resumes/${dialog.resume.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: formData.get("title"),
          }),
        }),
      );

      showToast({
        title: "Resume renamed",
        tone: "success",
      });
      setDialog({ type: "closed" });
      router.refresh();
    } catch (error) {
      showToast({
        title: "Resume could not be renamed",
        description: error instanceof Error ? error.message : undefined,
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteResume() {
    if (dialog.type !== "delete") {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`/api/v1/resumes/${dialog.resume.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const payload = (await response.json()) as {
          error?: { message?: string };
        };
        throw new Error(payload.error?.message ?? "The resume could not be deleted.");
      }

      showToast({
        title: "Resume moved to trash",
        description: "You can restore it from the trash section.",
        tone: "success",
      });
      setDialog({ type: "closed" });
      router.refresh();
    } catch (error) {
      showToast({
        title: "Resume could not be deleted",
        description: error instanceof Error ? error.message : undefined,
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function duplicateResume(resume: ResumeCardDTO) {
    setActionId(resume.id);

    try {
      await readApiResponse<ResumeSnapshotDTO>(
        await fetch(`/api/v1/resumes/${resume.id}/duplicate`, {
          method: "POST",
        }),
      );

      showToast({
        title: "Resume duplicated",
        description: "A new independent copy was added to your dashboard.",
        tone: "success",
      });
      router.refresh();
    } catch (error) {
      showToast({
        title: "Resume could not be duplicated",
        description: error instanceof Error ? error.message : undefined,
        tone: "danger",
      });
    } finally {
      setActionId(undefined);
    }
  }

  async function restoreResume(resume: ResumeCardDTO) {
    setActionId(resume.id);

    try {
      await readApiResponse<ResumeSnapshotDTO>(
        await fetch(`/api/v1/resumes/${resume.id}/restore`, {
          method: "POST",
        }),
      );

      showToast({
        title: "Resume restored",
        tone: "success",
      });
      router.refresh();
    } catch (error) {
      showToast({
        title: "Resume could not be restored",
        description: error instanceof Error ? error.message : undefined,
        tone: "danger",
      });
    } finally {
      setActionId(undefined);
    }
  }

  return (
    <main className="pb-20 sm:pb-0">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
            Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Your resumes
          </h1>
          <p className="mt-2 text-muted">
            Create and manage resumes that are private to your account.
          </p>
        </div>
        <Button onClick={() => setDialog({ type: "create" })}>Create resume</Button>
      </div>

      {activeResumes.length === 0 ? (
        <Card className="mt-8 grid min-h-80 place-items-center border-dashed text-center">
          <div>
            <div
              aria-hidden="true"
              className="mx-auto grid size-12 place-items-center rounded-full bg-accent-subtle text-2xl text-accent"
            >
              +
            </div>
            <h2 className="mt-4 text-xl font-bold">Create your first resume</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Start with a title and template. Your private resume record and default
              sections will be created together.
            </p>
            <Button className="mt-5" onClick={() => setDialog({ type: "create" })}>
              Create resume
            </Button>
          </div>
        </Card>
      ) : (
        <section
          aria-label="Resume list"
          className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {activeResumes.map((resume) => (
            <Card className="p-0" key={resume.id}>
              <Link
                aria-label={`Edit ${resume.title}`}
                className="block border-b border-border"
                href={`/dashboard/resumes/${resume.id}/edit` as Route}
              >
                <div className="aspect-[4/3] bg-surface-subtle p-5">
                  <div className="mx-auto h-full max-w-[180px] bg-white p-4 shadow-md transition hover:-translate-y-1">
                    <div className="h-4 w-3/4 rounded bg-primary" />
                    <div className="mt-2 h-2 w-1/2 rounded bg-border" />
                    <div className="mt-6 h-2 w-1/3 rounded bg-accent" />
                    <div className="mt-3 space-y-2">
                      <div className="h-1.5 rounded bg-border" />
                      <div className="h-1.5 rounded bg-border" />
                      <div className="h-1.5 w-4/5 rounded bg-border" />
                    </div>
                  </div>
                </div>
              </Link>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold">{resume.title}</h2>
                    <p className="mt-1 text-sm text-muted">
                      {templateLabels[resume.templateKey]} template
                    </p>
                  </div>
                  <Badge tone="neutral">Draft</Badge>
                </div>

                <p className="mt-4 text-xs text-muted">
                  Updated {formatUpdatedAt(resume.updatedAt)}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <ButtonLink
                    href={`/dashboard/resumes/${resume.id}/edit` as Route}
                    size="sm"
                  >
                    Edit
                  </ButtonLink>
                  <Button
                    onClick={() => setDialog({ type: "rename", resume })}
                    size="sm"
                    variant="secondary"
                  >
                    Rename
                  </Button>
                  <Button
                    disabled={actionId === resume.id}
                    onClick={() => duplicateResume(resume)}
                    size="sm"
                    variant="secondary"
                  >
                    {actionId === resume.id ? "Copying…" : "Duplicate"}
                  </Button>
                  <Button
                    onClick={() => setDialog({ type: "delete", resume })}
                    size="sm"
                    variant="ghost"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </section>
      )}

      {deletedResumes.length > 0 ? (
        <details className="mt-10 rounded-2xl border border-border bg-surface">
          <summary className="cursor-pointer px-5 py-4 font-bold">
            Trash ({deletedResumes.length})
          </summary>
          <div className="grid gap-3 border-t border-border p-5">
            {deletedResumes.map((resume) => (
              <div
                className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                key={resume.id}
              >
                <div>
                  <p className="font-semibold">{resume.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    Deleted {formatUpdatedAt(resume.deletedAt ?? resume.updatedAt)}
                  </p>
                </div>
                <Button
                  disabled={actionId === resume.id}
                  onClick={() => restoreResume(resume)}
                  size="sm"
                  variant="secondary"
                >
                  {actionId === resume.id ? "Restoring…" : "Restore"}
                </Button>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      <Dialog
        description={
          dialog.type === "delete"
            ? "The resume will be hidden from your dashboard but can be restored later."
            : undefined
        }
        onClose={() => setDialog({ type: "closed" })}
        open={dialog.type !== "closed"}
        title={dialogTitle}
      >
        {dialog.type === "create" ? (
          <form className="grid gap-5" onSubmit={createResume}>
            <FormField id="new-resume-title" label="Resume title" required>
              <Input
                autoFocus
                defaultValue={DEFAULT_RESUME_TITLE}
                id="new-resume-title"
                maxLength={160}
                name="title"
                required
              />
            </FormField>
            <FormField id="new-resume-template" label="Template">
              <Select
                defaultValue={DEFAULT_RESUME_TEMPLATE}
                id="new-resume-template"
                name="templateKey"
              >
                {RESUME_TEMPLATE_KEYS.map((templateKey) => (
                  <option key={templateKey} value={templateKey}>
                    {templateLabels[templateKey]}
                  </option>
                ))}
              </Select>
            </FormField>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setDialog({ type: "closed" })} variant="secondary">
                Cancel
              </Button>
              <Button disabled={submitting} type="submit">
                {submitting ? "Creating…" : "Create resume"}
              </Button>
            </div>
          </form>
        ) : null}

        {dialog.type === "rename" ? (
          <form className="grid gap-5" onSubmit={renameResume}>
            <FormField id="rename-resume-title" label="Resume title" required>
              <Input
                autoFocus
                defaultValue={dialog.resume.title}
                id="rename-resume-title"
                maxLength={160}
                name="title"
                required
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setDialog({ type: "closed" })} variant="secondary">
                Cancel
              </Button>
              <Button disabled={submitting} type="submit">
                {submitting ? "Saving…" : "Save title"}
              </Button>
            </div>
          </form>
        ) : null}

        {dialog.type === "delete" ? (
          <div>
            <p className="text-sm leading-6 text-muted">
              Move <strong className="text-foreground">{dialog.resume.title}</strong> to
              trash?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button onClick={() => setDialog({ type: "closed" })} variant="secondary">
                Cancel
              </Button>
              <Button disabled={submitting} onClick={deleteResume} variant="danger">
                {submitting ? "Deleting…" : "Move to trash"}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </main>
  );
}
