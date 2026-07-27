import { describe, expect, it } from "vitest";

import {
  DEFAULT_RESUME_SECTIONS,
  RESUME_SECTION_KEYS,
  RESUME_TEMPLATE_KEYS,
} from "@/lib/resumes/constants";

describe("resume domain constants", () => {
  it("creates one ordered configuration for every supported section", () => {
    expect(DEFAULT_RESUME_SECTIONS).toHaveLength(12);
    expect(DEFAULT_RESUME_SECTIONS.map((section) => section.sectionKey)).toEqual(
      RESUME_SECTION_KEYS,
    );
    expect(DEFAULT_RESUME_SECTIONS.map((section) => section.sortOrder)).toEqual([
      ...Array(12).keys(),
    ]);
  });

  it("exposes the ten free template keys", () => {
    expect(RESUME_TEMPLATE_KEYS).toHaveLength(10);
  });
});
