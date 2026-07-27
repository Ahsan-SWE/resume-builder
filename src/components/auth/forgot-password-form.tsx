"use client";

import { useState } from "react";

import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { forgotPasswordSchema } from "@/lib/auth/validation";

export function ForgotPasswordForm() {
  const [emailError, setEmailError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailError(undefined);
    setFormError(undefined);

    const formData = new FormData(event.currentTarget);
    const parsed = forgotPasswordSchema.safeParse({
      email: formData.get("email"),
    });

    if (!parsed.success) {
      setEmailError(parsed.error.flatten().fieldErrors.email?.[0]);
      return;
    }

    setSubmitting(true);

    const { error } = await authClient.requestPasswordReset({
      email: parsed.data.email,
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setSubmitting(false);

    if (error) {
      setFormError("The request could not be completed. Please try again.");
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        className="rounded-xl border border-success bg-success-subtle p-4 text-sm leading-6 text-success"
        role="status"
      >
        If an account exists for that email, a password-reset link has been sent.
      </div>
    );
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      <FormError message={formError} />
      <FormField id="email" label="Email address" error={emailError} required>
        <Input
          aria-describedby={emailError ? "email-error" : undefined}
          aria-invalid={Boolean(emailError)}
          autoComplete="email"
          id="email"
          name="email"
          placeholder="alex@example.com"
          required
          type="email"
        />
      </FormField>
      <Button className="w-full" disabled={submitting} size="lg" type="submit">
        {submitting ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
