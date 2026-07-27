import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = {
  title: "Forgot password",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      description="Enter your account email. The response is the same whether or not an account exists."
      eyebrow="Account recovery"
      footer={
        <Link className="font-semibold text-accent hover:underline" href="/login">
          Return to sign in
        </Link>
      }
      title="Reset your password"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
