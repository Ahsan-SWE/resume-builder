export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div aria-live="polite" className="text-center">
        <div
          aria-hidden="true"
          className="mx-auto size-8 animate-spin rounded-full border-4 border-border border-t-accent"
        />
        <p className="mt-4 font-semibold">Loading your workspace…</p>
      </div>
    </main>
  );
}
