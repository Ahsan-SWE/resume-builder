import { describe, expect, it } from "vitest";

import {
  normalizeResumeContent,
  normalizeResumeContentUpdate,
} from "@/lib/phase3a/normalize";

describe("phase 3A resume content normalization", () => {
  it("trims fields and removes empty repeatable items", () => {
    const content = normalizeResumeContent({
      basics: {
        fullName: "  Alex Morgan  ",
        summary: "  Product engineer  ",
      },
      experiences: [
        {},
        {
          company: "  Northstar Labs ",
          position: " Engineer ",
          startDate: "2024-01",
        },
      ],
      educations: [{}],
      skills: [{ name: " TypeScript " }, { name: "   " }],
    });

    expect(content.basics.fullName).toBe("Alex Morgan");
    expect(content.experiences).toHaveLength(1);
    expect(content.educations).toHaveLength(0);
    expect(content.skills).toEqual([
      {
        id: "",
        name: "TypeScript",
        level: "",
      },
    ]);
  });

  it("requires a positive integer expected revision", () => {
    expect(
      normalizeResumeContentUpdate({
        expectedRevision: 3,
        basics: {},
      })?.expectedRevision,
    ).toBe(3);

    expect(
      normalizeResumeContentUpdate({
        expectedRevision: 0,
      }),
    ).toBeNull();
  });

  it("clears the end date for a current role", () => {
    const content = normalizeResumeContent({
      experiences: [
        {
          company: "Northstar",
          isCurrent: true,
          endDate: "2026-01",
        },
      ],
    });

    expect(content.experiences[0]?.endDate).toBe("");
  });
});
