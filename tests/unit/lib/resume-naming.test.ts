import { describe, expect, it } from "vitest";

import { buildDuplicateResumeTitle } from "@/lib/resumes/naming";

describe("buildDuplicateResumeTitle", () => {
  it("adds a copy suffix", () => {
    expect(buildDuplicateResumeTitle("Software Engineer")).toBe("Software Engineer Copy");
  });

  it("keeps the resulting title within the database limit", () => {
    const title = buildDuplicateResumeTitle("A".repeat(200));

    expect(title).toHaveLength(160);
    expect(title.endsWith(" Copy")).toBe(true);
  });

  it("uses a safe fallback for blank input", () => {
    expect(buildDuplicateResumeTitle("   ")).toBe("Untitled Resume Copy");
  });
});
