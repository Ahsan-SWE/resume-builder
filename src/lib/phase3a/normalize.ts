import type {
  ResumeBasics,
  ResumeContent,
  ResumeContentUpdate,
  ResumeEducation,
  ResumeExperience,
  ResumeSkill,
} from "./types";

const YEAR_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function text(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maxLength);
}

function date(value: unknown): string {
  const normalized = text(value, 7);
  return YEAR_MONTH_PATTERN.test(normalized) ? normalized : "";
}

function boolean(value: unknown): boolean {
  return value === true;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function normalizeBasics(value: unknown): ResumeBasics {
  const source = record(value);

  return {
    fullName: text(source.fullName, 160),
    headline: text(source.headline, 200),
    email: text(source.email, 320),
    phone: text(source.phone, 80),
    location: text(source.location, 200),
    website: text(source.website, 500),
    summary: text(source.summary, 4_000),
  };
}

function normalizeExperience(value: unknown): ResumeExperience {
  const source = record(value);
  const isCurrent = boolean(source.isCurrent);

  return {
    id: text(source.id, 80),
    company: text(source.company, 200),
    position: text(source.position, 200),
    location: text(source.location, 200),
    startDate: date(source.startDate),
    endDate: isCurrent ? "" : date(source.endDate),
    isCurrent,
    description: text(source.description, 4_000),
  };
}

function isMeaningfulExperience(item: ResumeExperience): boolean {
  return Boolean(
    item.company ||
    item.position ||
    item.location ||
    item.startDate ||
    item.endDate ||
    item.description,
  );
}

function normalizeEducation(value: unknown): ResumeEducation {
  const source = record(value);

  return {
    id: text(source.id, 80),
    institution: text(source.institution, 240),
    degree: text(source.degree, 200),
    field: text(source.field, 200),
    location: text(source.location, 200),
    startDate: date(source.startDate),
    endDate: date(source.endDate),
    description: text(source.description, 4_000),
  };
}

function isMeaningfulEducation(item: ResumeEducation): boolean {
  return Boolean(
    item.institution ||
    item.degree ||
    item.field ||
    item.location ||
    item.startDate ||
    item.endDate ||
    item.description,
  );
}

function normalizeSkill(value: unknown): ResumeSkill {
  const source = record(value);

  return {
    id: text(source.id, 80),
    name: text(source.name, 120),
    level: text(source.level, 80),
  };
}

export function normalizeResumeContent(value: unknown): ResumeContent {
  const source = record(value);

  return {
    basics: normalizeBasics(source.basics),
    experiences: list(source.experiences)
      .slice(0, 20)
      .map(normalizeExperience)
      .filter(isMeaningfulExperience),
    educations: list(source.educations)
      .slice(0, 20)
      .map(normalizeEducation)
      .filter(isMeaningfulEducation),
    skills: list(source.skills)
      .slice(0, 50)
      .map(normalizeSkill)
      .filter((skill) => Boolean(skill.name)),
  };
}

export function normalizeResumeContentUpdate(value: unknown): ResumeContentUpdate | null {
  const source = record(value);
  const expectedRevision = source.expectedRevision;

  if (
    typeof expectedRevision !== "number" ||
    !Number.isInteger(expectedRevision) ||
    expectedRevision < 1
  ) {
    return null;
  }

  return {
    expectedRevision,
    ...normalizeResumeContent(source),
  };
}
