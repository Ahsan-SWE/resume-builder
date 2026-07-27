import { describe, expect, it } from "vitest";

import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/auth/validation";

describe("authentication validation", () => {
  it("normalizes sign-up email and accepts a strong-enough password", () => {
    const result = signUpSchema.parse({
      name: "  Alex Morgan  ",
      email: "  ALEX@EXAMPLE.COM ",
      password: "correct-horse-battery",
      confirmPassword: "correct-horse-battery",
    });

    expect(result.name).toBe("Alex Morgan");
    expect(result.email).toBe("alex@example.com");
  });

  it("rejects mismatched sign-up passwords", () => {
    const result = signUpSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "correct-horse-battery",
      confirmPassword: "different-password",
    });

    expect(result.success).toBe(false);
  });

  it("requires a password for sign-in", () => {
    const result = signInSchema.safeParse({
      email: "alex@example.com",
      password: "",
      rememberMe: false,
    });

    expect(result.success).toBe(false);
  });

  it("normalizes password-reset email", () => {
    const result = forgotPasswordSchema.parse({
      email: " ALEX@EXAMPLE.COM ",
    });

    expect(result.email).toBe("alex@example.com");
  });

  it("rejects a reset password shorter than ten characters", () => {
    const result = resetPasswordSchema.safeParse({
      password: "short",
      confirmPassword: "short",
    });

    expect(result.success).toBe(false);
  });
});
