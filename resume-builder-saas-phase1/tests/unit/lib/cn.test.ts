import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils/cn";

describe("cn", () => {
  it("joins truthy class values", () => {
    expect(cn("base", false, undefined, "active")).toBe("base active");
  });

  it("supports conditional class maps", () => {
    expect(cn({ visible: true, hidden: false })).toBe("visible");
  });
});
