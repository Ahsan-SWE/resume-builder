import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="max-w-lg text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">404</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight">Page not found</h1>
        <p className="mt-4 leading-7 text-muted">
          The page may have moved, or the resume link is no longer available.
        </p>
        <ButtonLink className="mt-8" href="/">
          Return home
        </ButtonLink>
      </div>
    </main>
  );
}
