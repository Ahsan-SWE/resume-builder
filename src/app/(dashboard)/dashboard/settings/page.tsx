import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <main className="pb-20 sm:pb-0">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
        Settings
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Account settings</h1>
      <p className="mt-2 text-muted">
        Authentication and account controls are implemented in Phase 1.
      </p>
      <Card className="mt-8">
        <p className="font-bold">No account connected</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          This Phase 0 route confirms the dashboard shell and responsive navigation.
        </p>
      </Card>
    </main>
  );
}
