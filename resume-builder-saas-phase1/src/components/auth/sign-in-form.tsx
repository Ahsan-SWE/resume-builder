"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { FormError } from "@/components/auth/form-error";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import { signInSchema } from "@/lib/auth/validation";

type FieldErrors = Partial<Record<"email" | "password", string>>;

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const parsed = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      rememberMe: formData.get("rememberMe") === "on",
    });

    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flattened.email?.[0],
        password: flattened.password?.[0],
      });
      return;
    }

    setSubmitting(true);

    const { error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
      rememberMe: parsed.data.rememberMe,
    });

    setSubmitting(false);

    if (error) {
      setFormError("Unable to sign in. Check your credentials and verify your email.");
      return;
    }

    const requestedPath = searchParams.get("next");
    const destination =
      requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
        ? requestedPath
        : "/dashboard";

    router.replace(destination as Route);
    router.refresh();
  }

  return (
    <form className="grid gap-5" noValidate onSubmit={handleSubmit}>
      {searchParams.get("verified") === "1" ? (
        <div
          className="rounded-xl border border-success bg-success-subtle px-4 py-3 text-sm font-semibold text-success"
          role="status"
        >
          Email verified. You can now sign in.
        </div>
      ) : null}

      {searchParams.get("reset") === "1" ? (
        <div
          className="rounded-xl border border-success bg-success-subtle px-4 py-3 text-sm font-semibold text-success"
          role="status"
        >
          Password updated. Sign in with your new password.
        </div>
      ) : null}

      <FormError message={formError} />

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
        action={
          <Link
            className="text-xs font-semibold text-accent hover:underline"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        }
        id="password"
        label="Password"
        error={fieldErrors.password}
        required
      >
        <Input
          aria-describedby={fieldErrors.password ? "password-error" : undefined}
          aria-invalid={Boolean(fieldErrors.password)}
          autoComplete="current-password"
          id="password"
          name="password"
          required
          type="password"
        />
      </FormField>

      <label className="flex items-center gap-3 text-sm text-muted">
        <input className="size-4 accent-accent" name="rememberMe" type="checkbox" />
        Keep me signed in
      </label>

      <Button className="w-full" disabled={submitting} size="lg" type="submit">
        {submitting ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
