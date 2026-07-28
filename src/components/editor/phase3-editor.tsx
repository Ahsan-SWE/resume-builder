"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type {
  ResumeContentSnapshot,
  ResumeEducation,
  ResumeExperience,
  ResumeSkill,
} from "@/lib/phase3a/types";

type SaveStatus = "loading" | "saved" | "saving" | "error" | "conflict";

type Phase3EditorProps = {
  resumeId: string;
  title: string;
  templateKey: string;
};

const emptyExperience = (): ResumeExperience => ({
  id: crypto.randomUUID(),
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  description: "",
});

const emptyEducation = (): ResumeEducation => ({
  id: crypto.randomUUID(),
  institution: "",
  degree: "",
  field: "",
  location: "",
  startDate: "",
  endDate: "",
  description: "",
});

const emptySkill = (): ResumeSkill => ({
  id: crypto.randomUUID(),
  name: "",
  level: "",
});

function statusLabel(status: SaveStatus): string {
  switch (status) {
    case "loading":
      return "Loading";
    case "saving":
      return "Saving…";
    case "error":
      return "Save failed";
    case "conflict":
      return "Updated elsewhere";
    default:
      return "Saved";
  }
}

function displayDate(startDate: string, endDate: string, current = false) {
  if (!startDate && !endDate && !current) {
    return "";
  }

  return [startDate, current ? "Present" : endDate].filter(Boolean).join(" – ");
}

export function Phase3Editor({ resumeId, title, templateKey }: Phase3EditorProps) {
  const [snapshot, setSnapshot] = useState<ResumeContentSnapshot | null>(null);
  const [status, setStatus] = useState<SaveStatus>("loading");
  const [message, setMessage] = useState("");
  const skipInitialSave = useRef(true);
  const latestSave = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const response = await fetch(`/api/v1/resumes/${resumeId}/content`, {
        cache: "no-store",
      });

      if (!response.ok) {
        if (!cancelled) {
          setStatus("error");
          setMessage("Could not load the resume.");
        }
        return;
      }

      const payload = (await response.json()) as {
        data: ResumeContentSnapshot;
      };

      if (!cancelled) {
        setSnapshot(payload.data);
        setStatus("saved");
        skipInitialSave.current = true;
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [resumeId]);

  useEffect(() => {
    if (!snapshot) {
      return;
    }

    if (skipInitialSave.current) {
      skipInitialSave.current = false;
      return;
    }

    const saveNumber = ++latestSave.current;
    setStatus("saving");
    setMessage("");

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/v1/resumes/${resumeId}/content`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            expectedRevision: snapshot.revision,
            basics: snapshot.basics,
            experiences: snapshot.experiences,
            educations: snapshot.educations,
            skills: snapshot.skills,
          }),
        });

        if (saveNumber !== latestSave.current) {
          return;
        }

        const payload = (await response.json()) as {
          data?: ResumeContentSnapshot;
          error?: { message?: string };
        };

        if (response.status === 409) {
          setStatus("conflict");
          setMessage("This resume changed in another tab. Refresh before editing again.");
          return;
        }

        if (!response.ok || !payload.data) {
          setStatus("error");
          setMessage(payload.error?.message ?? "Autosave failed.");
          return;
        }

        setSnapshot(payload.data);
        skipInitialSave.current = true;
        setStatus("saved");
      } catch {
        if (saveNumber === latestSave.current) {
          setStatus("error");
          setMessage("Autosave failed. Check your connection.");
        }
      }
    }, 800);

    return () => window.clearTimeout(timer);
  }, [resumeId, snapshot]);

  const hasExperience = useMemo(
    () =>
      snapshot?.experiences.some(
        (item) =>
          item.company ||
          item.position ||
          item.location ||
          item.startDate ||
          item.endDate ||
          item.description,
      ) ?? false,
    [snapshot?.experiences],
  );

  const hasEducation = useMemo(
    () =>
      snapshot?.educations.some(
        (item) =>
          item.institution ||
          item.degree ||
          item.field ||
          item.location ||
          item.startDate ||
          item.endDate ||
          item.description,
      ) ?? false,
    [snapshot?.educations],
  );

  const visibleSkills = useMemo(
    () => snapshot?.skills.filter((item) => item.name.trim()) ?? [],
    [snapshot?.skills],
  );

  if (!snapshot) {
    return (
      <div className="mx-auto max-w-7xl p-8">
        <p className="text-sm text-slate-600">{message || "Loading editor…"}</p>
      </div>
    );
  }

  const updateBasics = (field: keyof ResumeContentSnapshot["basics"], value: string) => {
    setSnapshot((current) =>
      current
        ? {
            ...current,
            basics: {
              ...current.basics,
              [field]: value,
            },
          }
        : current,
    );
  };

  const updateExperience = (index: number, patch: Partial<ResumeExperience>) => {
    setSnapshot((current) =>
      current
        ? {
            ...current,
            experiences: current.experiences.map((item, itemIndex) =>
              itemIndex === index ? { ...item, ...patch } : item,
            ),
          }
        : current,
    );
  };

  const updateEducation = (index: number, patch: Partial<ResumeEducation>) => {
    setSnapshot((current) =>
      current
        ? {
            ...current,
            educations: current.educations.map((item, itemIndex) =>
              itemIndex === index ? { ...item, ...patch } : item,
            ),
          }
        : current,
    );
  };

  const updateSkill = (index: number, patch: Partial<ResumeSkill>) => {
    setSnapshot((current) =>
      current
        ? {
            ...current,
            skills: current.skills.map((item, itemIndex) =>
              itemIndex === index ? { ...item, ...patch } : item,
            ),
          }
        : current,
    );
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto grid max-w-7xl gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)] lg:p-8">
        <section className="space-y-5">
          <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
                  Resume editor
                </p>
                <h1 className="mt-1 text-2xl font-bold text-slate-950">{title}</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Template: {templateKey} · Revision {snapshot.revision}
                </p>
              </div>
              <div
                aria-live="polite"
                className="rounded-full border border-slate-200 px-3 py-1 text-sm font-medium text-slate-700"
              >
                {statusLabel(status)}
              </div>
            </div>
            {message ? (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                {message}
              </p>
            ) : null}
          </header>

          <EditorCard title="Personal information">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Full name"
                value={snapshot.basics.fullName}
                onChange={(value) => updateBasics("fullName", value)}
              />
              <TextField
                label="Professional headline"
                value={snapshot.basics.headline}
                onChange={(value) => updateBasics("headline", value)}
              />
              <TextField
                label="Email"
                type="email"
                value={snapshot.basics.email}
                onChange={(value) => updateBasics("email", value)}
              />
              <TextField
                label="Phone"
                value={snapshot.basics.phone}
                onChange={(value) => updateBasics("phone", value)}
              />
              <TextField
                label="Location"
                value={snapshot.basics.location}
                onChange={(value) => updateBasics("location", value)}
              />
              <TextField
                label="Website"
                type="url"
                value={snapshot.basics.website}
                onChange={(value) => updateBasics("website", value)}
              />
            </div>
            <TextAreaField
              label="Career summary"
              value={snapshot.basics.summary}
              onChange={(value) => updateBasics("summary", value)}
            />
          </EditorCard>

          <EditorCard
            title="Experience"
            actionLabel="Add experience"
            onAction={() =>
              setSnapshot((current) =>
                current
                  ? {
                      ...current,
                      experiences: [...current.experiences, emptyExperience()],
                    }
                  : current,
              )
            }
          >
            {snapshot.experiences.length === 0 ? (
              <EmptyState text="Add your first work experience." />
            ) : null}
            {snapshot.experiences.map((item, index) => (
              <RepeatableCard
                key={item.id}
                title={`Experience ${index + 1}`}
                onRemove={() =>
                  setSnapshot((current) =>
                    current
                      ? {
                          ...current,
                          experiences: current.experiences.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        }
                      : current,
                  )
                }
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <TextField
                    label="Position"
                    value={item.position}
                    onChange={(value) => updateExperience(index, { position: value })}
                  />
                  <TextField
                    label="Company"
                    value={item.company}
                    onChange={(value) => updateExperience(index, { company: value })}
                  />
                  <TextField
                    label="Location"
                    value={item.location}
                    onChange={(value) => updateExperience(index, { location: value })}
                  />
                  <TextField
                    label="Start month"
                    type="month"
                    value={item.startDate}
                    onChange={(value) => updateExperience(index, { startDate: value })}
                  />
                  <TextField
                    label="End month"
                    type="month"
                    disabled={item.isCurrent}
                    value={item.endDate}
                    onChange={(value) => updateExperience(index, { endDate: value })}
                  />
                  <label className="flex items-center gap-2 self-end pb-3 text-sm text-slate-700">
                    <input
                      checked={item.isCurrent}
                      type="checkbox"
                      onChange={(event) =>
                        updateExperience(index, {
                          isCurrent: event.target.checked,
                          endDate: event.target.checked ? "" : item.endDate,
                        })
                      }
                    />
                    I currently work here
                  </label>
                </div>
                <TextAreaField
                  label="Achievements and responsibilities"
                  value={item.description}
                  onChange={(value) => updateExperience(index, { description: value })}
                />
              </RepeatableCard>
            ))}
          </EditorCard>

          <EditorCard
            title="Education"
            actionLabel="Add education"
            onAction={() =>
              setSnapshot((current) =>
                current
                  ? {
                      ...current,
                      educations: [...current.educations, emptyEducation()],
                    }
                  : current,
              )
            }
          >
            {snapshot.educations.length === 0 ? (
              <EmptyState text="Add your education." />
            ) : null}
            {snapshot.educations.map((item, index) => (
              <RepeatableCard
                key={item.id}
                title={`Education ${index + 1}`}
                onRemove={() =>
                  setSnapshot((current) =>
                    current
                      ? {
                          ...current,
                          educations: current.educations.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        }
                      : current,
                  )
                }
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <TextField
                    label="Institution"
                    value={item.institution}
                    onChange={(value) => updateEducation(index, { institution: value })}
                  />
                  <TextField
                    label="Degree"
                    value={item.degree}
                    onChange={(value) => updateEducation(index, { degree: value })}
                  />
                  <TextField
                    label="Field of study"
                    value={item.field}
                    onChange={(value) => updateEducation(index, { field: value })}
                  />
                  <TextField
                    label="Location"
                    value={item.location}
                    onChange={(value) => updateEducation(index, { location: value })}
                  />
                  <TextField
                    label="Start month"
                    type="month"
                    value={item.startDate}
                    onChange={(value) => updateEducation(index, { startDate: value })}
                  />
                  <TextField
                    label="End month"
                    type="month"
                    value={item.endDate}
                    onChange={(value) => updateEducation(index, { endDate: value })}
                  />
                </div>
                <TextAreaField
                  label="Details"
                  value={item.description}
                  onChange={(value) => updateEducation(index, { description: value })}
                />
              </RepeatableCard>
            ))}
          </EditorCard>

          <EditorCard
            title="Skills"
            actionLabel="Add skill"
            onAction={() =>
              setSnapshot((current) =>
                current
                  ? {
                      ...current,
                      skills: [...current.skills, emptySkill()],
                    }
                  : current,
              )
            }
          >
            {snapshot.skills.length === 0 ? (
              <EmptyState text="Add your strongest skills." />
            ) : null}
            <div className="space-y-3">
              {snapshot.skills.map((item, index) => (
                <div
                  className="grid gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_180px_auto]"
                  key={item.id}
                >
                  <TextField
                    label="Skill"
                    value={item.name}
                    onChange={(value) => updateSkill(index, { name: value })}
                  />
                  <TextField
                    label="Level"
                    value={item.level}
                    onChange={(value) => updateSkill(index, { level: value })}
                  />
                  <button
                    className="self-end rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700"
                    type="button"
                    onClick={() =>
                      setSnapshot((current) =>
                        current
                          ? {
                              ...current,
                              skills: current.skills.filter(
                                (_, itemIndex) => itemIndex !== index,
                              ),
                            }
                          : current,
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </EditorCard>
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Live preview
            </p>
            <article className="mx-auto min-h-[720px] max-w-[720px] bg-white p-8 text-slate-900 shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
              <header className="border-b-2 border-blue-600 pb-5">
                {snapshot.basics.fullName ? (
                  <h2 className="text-3xl font-bold">{snapshot.basics.fullName}</h2>
                ) : null}
                {snapshot.basics.headline ? (
                  <p className="mt-1 text-lg text-blue-700">{snapshot.basics.headline}</p>
                ) : null}
                <p className="mt-3 text-sm text-slate-600">
                  {[
                    snapshot.basics.email,
                    snapshot.basics.phone,
                    snapshot.basics.location,
                    snapshot.basics.website,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </header>

              {snapshot.basics.summary ? (
                <PreviewSection title="Profile">
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                    {snapshot.basics.summary}
                  </p>
                </PreviewSection>
              ) : null}

              {hasExperience ? (
                <PreviewSection title="Experience">
                  <div className="space-y-5">
                    {snapshot.experiences.map((item) =>
                      item.company ||
                      item.position ||
                      item.description ||
                      item.startDate ||
                      item.endDate ? (
                        <div key={item.id}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              {item.position ? (
                                <h4 className="font-semibold">{item.position}</h4>
                              ) : null}
                              <p className="text-sm text-slate-600">
                                {[item.company, item.location]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                            <p className="shrink-0 text-xs text-slate-500">
                              {displayDate(item.startDate, item.endDate, item.isCurrent)}
                            </p>
                          </div>
                          {item.description ? (
                            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      ) : null,
                    )}
                  </div>
                </PreviewSection>
              ) : null}

              {hasEducation ? (
                <PreviewSection title="Education">
                  <div className="space-y-4">
                    {snapshot.educations.map((item) =>
                      item.institution ||
                      item.degree ||
                      item.field ||
                      item.description ? (
                        <div key={item.id}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-semibold">
                                {[item.degree, item.field].filter(Boolean).join(", ")}
                              </h4>
                              <p className="text-sm text-slate-600">
                                {[item.institution, item.location]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                            <p className="shrink-0 text-xs text-slate-500">
                              {displayDate(item.startDate, item.endDate)}
                            </p>
                          </div>
                          {item.description ? (
                            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      ) : null,
                    )}
                  </div>
                </PreviewSection>
              ) : null}

              {visibleSkills.length > 0 ? (
                <PreviewSection title="Skills">
                  <p className="text-sm leading-7 text-slate-700">
                    {visibleSkills
                      .map((skill) =>
                        skill.level ? `${skill.name} (${skill.level})` : skill.name,
                      )
                      .join(" · ")}
                  </p>
                </PreviewSection>
              ) : null}
            </article>
          </div>
        </aside>
      </div>
    </main>
  );
}

function EditorCard({
  title,
  actionLabel,
  onAction,
  children,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
        {actionLabel && onAction ? (
          <button
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
            type="button"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function RepeatableCard({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <button
          className="text-sm font-medium text-red-700"
          type="button"
          onClick={onRemove}
        >
          Remove
        </button>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none focus:border-blue-500 disabled:bg-slate-100"
        disabled={disabled}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <textarea
        className="mt-1 min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none focus:border-blue-500"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
      {text}
    </p>
  );
}

function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-800">
        {title}
      </h3>
      {children}
    </section>
  );
}
