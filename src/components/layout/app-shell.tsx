import Link from "next/link";
import type { ReactNode } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";

const navigation = [
  { href: "/dashboard", label: "Resumes" },
  { href: "/dashboard/templates", label: "Templates" },
  { href: "/dashboard/settings", label: "Settings" },
] as const;

type AppShellProps = {
  children: ReactNode;
  user: {
    name: string;
    email: string;
  };
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function AppShell({ children, user }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link className="font-bold tracking-tight" href="/dashboard">
            Resume Builder
          </Link>
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 sm:flex"
          >
            {navigation.map((item) => (
              <Link
                className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-subtle hover:text-foreground"
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden text-right md:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="max-w-52 truncate text-xs text-muted">{user.email}</p>
            </div>
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-white"
            >
              {initials(user.name) || "U"}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-border bg-surface p-2 sm:hidden"
      >
        {navigation.map((item) => (
          <Link
            className="rounded-lg px-2 py-2 text-center text-xs font-semibold text-muted hover:bg-surface-subtle"
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
