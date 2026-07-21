import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders an accessible button and handles clicks", () => {
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Create resume</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Create resume" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("cannot be clicked while disabled", () => {
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Saving
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Saving" }));

    expect(onClick).not.toHaveBeenCalled();
  });
});
