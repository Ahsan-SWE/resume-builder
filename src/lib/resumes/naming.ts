const MAX_RESUME_TITLE_LENGTH = 160;
const COPY_SUFFIX = " Copy";

export function buildDuplicateResumeTitle(title: string): string {
  const availableLength = MAX_RESUME_TITLE_LENGTH - COPY_SUFFIX.length;
  const baseTitle = title.trim().slice(0, availableLength).trimEnd();

  return `${baseTitle || "Untitled Resume"}${COPY_SUFFIX}`;
}
