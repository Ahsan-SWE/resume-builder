export const RESUME_TEMPLATE_KEYS = [
  "classic",
  "modern",
  "minimal",
  "professional",
  "executive",
  "compact",
  "elegant",
  "technical",
  "sidebar",
  "creative",
] as const;

export type ResumeTemplateKey = (typeof RESUME_TEMPLATE_KEYS)[number];

export const RESUME_SECTION_KEYS = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "training",
  "languages",
  "awards",
  "volunteer",
  "references",
  "links",
] as const;

export type ResumeSectionKey = (typeof RESUME_SECTION_KEYS)[number];

export const DEFAULT_RESUME_SECTIONS = RESUME_SECTION_KEYS.map(
  (sectionKey, sortOrder) => ({
    sectionKey,
    sortOrder,
    enabled: true,
  }),
);

export const DEFAULT_RESUME_TITLE = "Untitled Resume";
export const DEFAULT_RESUME_TEMPLATE: ResumeTemplateKey = "classic";
