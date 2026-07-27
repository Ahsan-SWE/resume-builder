"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function signOut() {
    setSubmitting(true);
    await authClient.signOut();
    router.replace("/login" as Route);
    router.refresh();
  }

  return (
    <Button disabled={submitting} onClick={signOut} size="sm" variant="ghost">
      {submitting ? "Signing out…" : "Sign out"}
    </Button>
  );
}
