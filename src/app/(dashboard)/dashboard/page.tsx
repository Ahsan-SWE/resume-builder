import type { Route } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const demoResumes = [
  {
    id: "demo",
    title: "Software Engineer Resume",
    template: "Modern",
    updated: "Updated just now",
    status: "Ready",
  },
  {
    id: "product",
    title: "Product Engineer Resume",
    template: "Classic",
    updated: "Updated 2 days ago",
    status: "Draft",
  },
] as const;

export default function DashboardPage() {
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
            Manage reusable resume information, templates, and exports.
          </p>
        </div>
        <ButtonLink href={"/dashboard/resumes/demo/edit" as Route}>
          Create resume
        </ButtonLink>
      </div>

      <section
        aria-label="Resume list"
        className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {demoResumes.map((resume) => (
          <Card className="group p-0" key={resume.id}>
            <Link
              aria-label={`Edit ${resume.title}`}
              className="block"
              href={`/dashboard/resumes/${resume.id}/edit` as Route}
            >
              <div className="aspect-[4/3] border-b border-border bg-surface-subtle p-5">
                <div className="mx-auto h-full max-w-[180px] bg-white p-4 shadow-md transition group-hover:-translate-y-1">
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
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">{resume.title}</h2>
                    <p className="mt-1 text-sm text-muted">{resume.template} template</p>
                  </div>
                  <Badge tone={resume.status === "Ready" ? "success" : "neutral"}>
                    {resume.status}
                  </Badge>
                </div>
                <p className="mt-5 text-xs text-muted">{resume.updated}</p>
              </div>
            </Link>
          </Card>
        ))}

        <Card className="grid min-h-72 place-items-center border-dashed text-center">
          <div>
            <div
              aria-hidden="true"
              className="mx-auto grid size-12 place-items-center rounded-full bg-accent-subtle text-2xl text-accent"
            >
              +
            </div>
            <h2 className="mt-4 font-bold">Start a new resume</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted">
              Create a resume and choose a free template after entering your details.
            </p>
            <ButtonLink
              className="mt-5"
              href={"/dashboard/resumes/demo/edit" as Route}
              variant="secondary"
            >
              Create resume
            </ButtonLink>
          </div>
        </Card>
      </section>
    </main>
  );
}
