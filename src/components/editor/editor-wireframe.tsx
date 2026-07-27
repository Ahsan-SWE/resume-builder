"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

type MobilePanel = "editor" | "preview";

type EditorWireframeProps = {
  resumeId: string;
  title: string;
  templateKey: string;
};

export function EditorWireframe({ resumeId, title, templateKey }: EditorWireframeProps) {
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("editor");
  const { showToast } = useToast();

  return (
    <main className="pb-20 sm:pb-0">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <Badge tone="success">Saved</Badge>
          </div>
          <p className="mt-1 text-sm text-muted">
            Resume record #{resumeId.slice(0, 8)} · {templateKey} template. Content
            editing begins in Phase 3.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() =>
              showToast({
                title: "Export foundation ready",
                description: "PDF and DOCX generation will be implemented in Phase 6.",
                tone: "neutral",
              })
            }
            variant="secondary"
          >
            Download
          </Button>
          <Button
            onClick={() =>
              showToast({
                title: "Demo saved",
                description: "Autosave and database persistence begin in Phase 3.",
                tone: "success",
              })
            }
          >
            Save demo
          </Button>
        </div>
      </div>

      <div
        aria-label="Editor panels"
        className="mb-4 grid grid-cols-2 rounded-xl bg-surface p-1 shadow-sm lg:hidden"
        role="tablist"
      >
        {(["editor", "preview"] as const).map((panel) => (
          <button
            aria-controls={`${panel}-panel`}
            aria-selected={mobilePanel === panel}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-bold capitalize",
              mobilePanel === panel ? "bg-primary text-white" : "text-muted",
            )}
            id={`${panel}-tab`}
            key={panel}
            onClick={() => setMobilePanel(panel)}
            role="tab"
            type="button"
          >
            {panel}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <section
          aria-labelledby="editor-tab"
          className={cn(mobilePanel !== "editor" && "hidden lg:block")}
          id="editor-panel"
          role="tabpanel"
        >
          <Card>
            <div className="border-b border-border pb-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                Personal information
              </p>
              <h2 className="mt-2 text-xl font-bold">Resume header</h2>
            </div>

            <div className="mt-5 grid gap-5">
              <FormField id="full-name" label="Full name" required>
                <Input defaultValue="Alex Morgan" id="full-name" />
              </FormField>

              <FormField id="headline" label="Professional headline">
                <Input defaultValue="Product-focused Software Engineer" id="headline" />
              </FormField>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="email" label="Email">
                  <Input defaultValue="alex@example.com" id="email" type="email" />
                </FormField>
                <FormField id="phone" label="Phone">
                  <Input defaultValue="+880 1700 000000" id="phone" type="tel" />
                </FormField>
              </div>

              <FormField id="template" label="Template">
                <Select defaultValue={templateKey} id="template">
                  <option value="classic">Classic</option>
                  <option value="modern">Modern</option>
                  <option value="minimal">Minimal</option>
                </Select>
              </FormField>
            </div>
          </Card>

          <Card className="mt-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                  Experience
                </p>
                <h2 className="mt-2 text-xl font-bold">Work history</h2>
              </div>
              <Button size="sm" variant="secondary">
                Add item
              </Button>
            </div>

            <div className="mt-5 rounded-xl border border-border p-4">
              <strong>Senior Engineer</strong>
              <p className="mt-1 text-sm text-muted">Northstar Labs · 2023–Present</p>
              <p className="mt-3 text-sm leading-6 text-muted">
                Built reliable product workflows with Next.js and TypeScript.
              </p>
            </div>
          </Card>
        </section>

        <section
          aria-labelledby="preview-tab"
          className={cn(
            "overflow-auto rounded-2xl bg-[#dfe2e8] p-3 sm:p-6",
            mobilePanel !== "preview" && "hidden lg:block",
          )}
          id="preview-panel"
          role="tabpanel"
        >
          <article className="resume-paper mx-auto p-[10%] text-black">
            <header className="border-b-[5px] border-blue-600 pb-6">
              <h2 className="text-4xl font-bold">Alex Morgan</h2>
              <p className="mt-2 text-lg text-blue-700">
                Product-focused Software Engineer
              </p>
              <p className="mt-4 text-xs text-slate-600">
                alex@example.com · +880 1700 000000 · Dhaka, Bangladesh
              </p>
            </header>

            <section className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                Profile
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-700">
                Software engineer focused on accessible product experiences, maintainable
                architecture, and reliable delivery.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                Experience
              </h3>
              <div className="mt-4">
                <div className="flex justify-between gap-4">
                  <strong>Senior Engineer</strong>
                  <span className="text-xs text-slate-500">2023–Present</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">Northstar Labs</p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                  <li>Built reliable product workflows with Next.js.</li>
                  <li>Improved delivery quality through automated testing.</li>
                  <li>Designed reusable foundations for multi-tenant products.</li>
                </ul>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
                Skills
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-700">
                TypeScript · Next.js · React · PostgreSQL · System Design
              </p>
            </section>
          </article>
        </section>
      </div>
    </main>
  );
}
