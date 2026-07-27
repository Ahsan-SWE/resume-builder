import Link from "next/link";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link className="mb-8 inline-flex font-bold tracking-tight" href="/">
          Resume Builder
        </Link>
        <Card className="p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
          <div className="mt-7">{children}</div>
          <div className="mt-7 border-t border-border pt-5 text-center text-sm text-muted">
            {footer}
          </div>
        </Card>
      </div>
    </main>
  );
}
