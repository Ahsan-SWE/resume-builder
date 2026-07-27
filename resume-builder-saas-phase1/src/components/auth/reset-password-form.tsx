"use client";

import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { resetPasswordSchema } from "@/lib/auth/validation";

type FieldErrors = Partial<Record<"password" | "confirmPassword", string>>;

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const invalidToken = searchParams.get("error") === "INVALID_TOKEN";
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(undefined);

    if (!token) {
      setFormError("This reset link is invalid or has expired.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const parsed = resetPasswordSchema.safeParse({
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        password: flattened.password?.[0],
        confirmPassword: flattened.confirmPassword?.[0],
      });
      return;
    }

    setSubmitting(true);
    const { error } = await authClient.resetPassword({
      newPassword: parsed.data.password,
      token,
    });
    setSubmitting(false);

    if (error) {
      setFormError("This reset link is invalid or has expired.");
      return;
    }

    router.replace("/login?reset=1" as Route);
  }

  if (!token || invalidToken) {
    return (
      <FormError message="This reset link is invalid or has expired. Request a new link." />
    );
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      <FormError message={formError} />
      <FormField
        description="Use at least 10 characters."
        id="password"
        label="New password"
        error={fieldErrors.password}
        required
      >
        <Input
          aria-describedby={
            fieldErrors.password ? "password-error" : "password-description"
          }
          aria-invalid={Boolean(fieldErrors.password)}
          autoComplete="new-password"
          id="password"
          name="password"
          required
          type="password"
        />
      </FormField>
      <FormField
        id="confirmPassword"
        label="Confirm new password"
        error={fieldErrors.confirmPassword}
        required
      >
        <Input
          aria-describedby={
            fieldErrors.confirmPassword ? "confirmPassword-error" : undefined
          }
          aria-invalid={Boolean(fieldErrors.confirmPassword)}
          autoComplete="new-password"
          id="confirmPassword"
          name="confirmPassword"
          required
          type="password"
        />
      </FormField>
      <Button className="w-full" disabled={submitting} size="lg" type="submit">
        {submitting ? "Updating password…" : "Update password"}
      </Button>
    </form>
  );
}
