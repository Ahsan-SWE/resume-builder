import { Card } from "@/components/ui/card";

export default function TemplatesPage() {
  return (
    <main className="pb-20 sm:pb-0">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent">
        Templates
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Template library</h1>
      <p className="mt-2 text-muted">
        The production template registry is implemented in Phase 5.
      </p>
      <Card className="mt-8">
        <p className="font-bold">Foundation placeholder</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Classic and Modern will be the first reference templates, followed by
          at least six additional free templates.
        </p>
      </Card>
    </main>
  );
}
