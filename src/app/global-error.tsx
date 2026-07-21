"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: "24px",
            fontFamily: "Arial, sans-serif",
          }}
        >
          <div style={{ maxWidth: 520, textAlign: "center" }}>
            <h1>Application unavailable</h1>
            <p>Reload the application. If the issue continues, contact support.</p>
            <button onClick={reset} type="button">
              Reload
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
