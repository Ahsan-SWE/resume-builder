import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Choose a new password",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      description="Choose a new password. Completing this flow revokes your existing sessions."
      eyebrow="Account recovery"
      footer={
        <Link
          className="font-semibold text-accent hover:underline"
          href="/forgot-password"
        >
          Request another link
        </Link>
      }
      title="Choose a new password"
    >
      <Suspense fallback={<p className="text-sm text-muted">Validating link…</p>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
