import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <AuthShell
      description="Sign in with your verified email address to manage your resumes."
      eyebrow="Welcome back"
      footer={
        <>
          New to Resume Builder?{" "}
          <Link className="font-semibold text-accent hover:underline" href="/signup">
            Create an account
          </Link>
        </>
      }
      title="Sign in"
    >
      <Suspense fallback={<p className="text-sm text-muted">Loading sign-in form…</p>}>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
