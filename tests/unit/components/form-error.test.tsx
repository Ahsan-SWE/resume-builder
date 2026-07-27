import { describe, expect, it } from "vitest";

import { render, screen } from "@testing-library/react";

import { FormError } from "@/components/auth/form-error";

describe("FormError", () => {
  it("renders an accessible alert", () => {
    render(<FormError message="Unable to sign in." />);

    expect(screen.getByRole("alert")).toHaveTextContent("Unable to sign in.");
  });

  it("renders nothing without a message", () => {
    const { container } = render(<FormError />);

    expect(container).toBeEmptyDOMElement();
  });
});
