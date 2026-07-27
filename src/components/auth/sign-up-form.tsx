"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { signUpSchema } from "@/lib/auth/validation";

type FieldErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword", string>
>;

export function SignUpForm() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const parsed = signUpSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        name: flattened.name?.[0],
        email: flattened.email?.[0],
        password: flattened.password?.[0],
        confirmPassword: flattened.confirmPassword?.[0],
      });
      return;
    }

    setSubmitting(true);

    const callbackURL = `${window.location.origin}/login?verified=1`;
    const { error } = await authClient.signUp.email({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
      callbackURL,
    });

    setSubmitting(false);

    if (error) {
      setFormError("We could not create the account. Check your details and try again.");
      return;
    }

    router.push(`/verify-email?email=${encodeURIComponent(parsed.data.email)}` as Route);
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      <FormError message={formError} />

      <FormField id="name" label="Full name" error={fieldErrors.name} required>
        <Input
          aria-describedby={fieldErrors.name ? "name-error" : undefined}
          aria-invalid={Boolean(fieldErrors.name)}
          autoComplete="name"
          id="name"
          name="name"
          placeholder="Alex Morgan"
          required
        />
      </FormField>

      <FormField id="email" label="Email address" error={fieldErrors.email} required>
        <Input
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          aria-invalid={Boolean(fieldErrors.email)}
          autoComplete="email"
          id="email"
          name="email"
          placeholder="alex@example.com"
          required
          type="email"
        />
      </FormField>

      <FormField
        description="Use at least 10 characters."
        id="password"
        label="Password"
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
        label="Confirm password"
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
        {submitting ? "Creating account…" : "Create free account"}
      </Button>

      <p className="text-center text-xs leading-5 text-muted">
        By creating an account, you agree to use the service responsibly. All resume
        templates are free.
      </p>

      <Link className="sr-only" href="/login">
        Sign in
      </Link>
    </form>
  );
}
