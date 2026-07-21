import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const capabilities = [
  "Only completed sections are rendered",
  "Eight to ten free templates",
  "Live A4 preview and autosave",
  "Private PDF and editable DOCX exports",
  "Optional public sharing with download control",
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-accent">
            Resume Builder SaaS
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-[-0.04em] sm:text-6xl">
            Build a resume that only shows what matters.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
            Enter your professional information once, choose a free template, and
            export a clean resume without empty headings or unused sections.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/dashboard" size="lg">
              Open dashboard demo
            </ButtonLink>
            <Link
              className="inline-flex min-h-12 items-center rounded-xl px-5 font-semibold text-muted hover:bg-surface"
              href="/dashboard/resumes/demo/edit"
            >
              View editor wireframe
            </Link>
          </div>

          <ul className="mt-10 grid gap-3 text-sm text-muted sm:grid-cols-2">
            {capabilities.map((capability) => (
              <li className="flex gap-3" key={capability}>
                <span aria-hidden="true" className="mt-0.5 text-success">
                  ✓
                </span>
                {capability}
              </li>
            ))}
          </ul>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Live preview
              </p>
              <p className="mt-1 font-bold">Modern template</p>
            </div>
            <span className="rounded-full bg-success-subtle px-3 py-1 text-xs font-bold text-success">
              Saved
            </span>
          </div>

          <div className="bg-surface-subtle p-5 sm:p-8">
            <article className="mx-auto min-h-[520px] max-w-md bg-white p-8 shadow-lg">
              <header className="border-b-4 border-accent pb-5">
                <h2 className="text-3xl font-bold">Alex Morgan</h2>
                <p className="mt-2 text-accent">Product-focused Software Engineer</p>
                <p className="mt-3 text-xs text-muted">
                  alex@example.com · Dhaka, Bangladesh · example.com
                </p>
              </header>
              <section className="mt-7">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                  Experience
                </h3>
                <div className="mt-4">
                  <div className="flex justify-between gap-4">
                    <strong>Senior Engineer</strong>
                    <span className="text-xs text-muted">2023–Present</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">Northstar Labs</p>
                  <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-6">
                    <li>Built reliable product workflows with Next.js.</li>
                    <li>Improved delivery quality through automated testing.</li>
                  </ul>
                </div>
              </section>
              <section className="mt-7">
                <h3 className="text-xs font-bold uppercase tracking-[0.2em]">
                  Skills
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted">
                  TypeScript · Next.js · PostgreSQL · System Design
                </p>
              </section>
            </article>
          </div>
        </Card>
      </section>
    </main>
  );
}
