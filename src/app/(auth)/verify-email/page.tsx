import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";

export const metadata = {
  title: "Verify email",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      description="Email verification protects your saved resume information."
      eyebrow="One more step"
      footer={
        <Link className="font-semibold text-accent hover:underline" href="/login">
          Return to sign in
        </Link>
      }
      title="Check your inbox"
    >
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <ResendVerificationForm />
      </Suspense>
    </AuthShell>
  );
}
