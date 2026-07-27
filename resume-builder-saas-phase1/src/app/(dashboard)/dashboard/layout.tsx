import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { requireServerSession } from "@/lib/auth/session";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireServerSession();

  return <AppShell user={session.user}>{children}</AppShell>;
}
