import { describe, expect, it } from "vitest";

import {
  createResumeSchema,
  duplicateResumeSchema,
  listResumesQuerySchema,
  updateResumeSchema,
} from "@/lib/resumes/validation";

describe("resume validation", () => {
  it("applies safe defaults when creating a resume", () => {
    expect(createResumeSchema.parse({})).toEqual({
      title: "Untitled Resume",
      templateKey: "classic",
    });
  });

  it("trims titles and rejects empty titles", () => {
    expect(
      createResumeSchema.parse({
        title: "  Product Engineer  ",
        templateKey: "modern",
      }),
    ).toEqual({
      title: "Product Engineer",
      templateKey: "modern",
    });

    expect(() =>
      createResumeSchema.parse({
        title: "   ",
        templateKey: "classic",
      }),
    ).toThrow();
  });

  it("requires at least one update field", () => {
    expect(() => updateResumeSchema.parse({})).toThrow();
    expect(updateResumeSchema.parse({ title: "Updated" })).toEqual({
      title: "Updated",
    });
  });

  it("limits dashboard list queries", () => {
    expect(
      listResumesQuerySchema.parse({
        status: "deleted",
        limit: "25",
      }),
    ).toEqual({
      status: "deleted",
      limit: 25,
    });

    expect(() =>
      listResumesQuerySchema.parse({
        status: "active",
        limit: "101",
      }),
    ).toThrow();
  });

  it("accepts an empty duplicate request", () => {
    expect(duplicateResumeSchema.parse({})).toEqual({});
  });
});
