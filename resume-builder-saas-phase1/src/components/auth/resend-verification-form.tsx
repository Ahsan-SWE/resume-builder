"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

export function ResendVerificationForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function resend() {
    if (!email) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: `${window.location.origin}/login?verified=1`,
    });
    setStatus(error ? "error" : "sent");
  }

  return (
    <div>
      <p className="text-sm leading-6 text-muted">
        We sent a verification link to{" "}
        <strong className="text-foreground">{email ?? "your email address"}</strong>. Open
        the link before signing in.
      </p>
      <Button
        className="mt-6 w-full"
        disabled={status === "sending" || status === "sent" || !email}
        onClick={resend}
        variant="secondary"
      >
        {status === "sending"
          ? "Sending…"
          : status === "sent"
            ? "Verification email sent"
            : "Resend verification email"}
      </Button>
      {status === "error" ? (
        <p className="mt-3 text-sm font-semibold text-danger" role="alert">
          The email could not be sent. Try again shortly.
        </p>
      ) : null}
    </div>
  );
}
