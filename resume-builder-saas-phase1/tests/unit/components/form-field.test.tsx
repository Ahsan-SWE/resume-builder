import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

describe("FormField", () => {
  it("connects a label and error to its input", () => {
    render(
      <FormField id="full-name" label="Full name" error="Name is required">
        <Input id="full-name" aria-invalid="true" aria-describedby="full-name-error" />
      </FormField>,
    );

    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Name is required");
  });
});
