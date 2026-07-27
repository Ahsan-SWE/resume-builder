export function FormError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <div
      className="rounded-xl border border-danger bg-danger-subtle px-4 py-3 text-sm font-semibold text-danger"
      role="alert"
    >
      {message}
    </div>
  );
}
