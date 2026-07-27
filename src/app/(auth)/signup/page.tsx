import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <AuthShell
      description="Create an account to save multiple resumes and use every template for free."
      eyebrow="Get started"
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-accent hover:underline" href="/login">
            Sign in
          </Link>
        </>
      }
      title="Create your account"
    >
      <SignUpForm />
    </AuthShell>
  );
}
