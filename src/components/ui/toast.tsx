"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { cn } from "@/lib/utils/cn";

type ToastTone = "neutral" | "success" | "danger";

type ToastMessage = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

type ToastInput = Omit<ToastMessage, "id">;

type ToastContextValue = {
  showToast: (toast: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const toneClasses: Record<ToastTone, string> = {
  neutral: "border-border",
  success: "border-success",
  danger: "border-danger",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: ToastInput) => {
      const id = crypto.randomUUID();

      setToasts((current) => [...current, { ...toast, id }]);
      window.setTimeout(() => removeToast(id), 4500);
    },
    [removeToast],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions removals"
        className="fixed bottom-4 right-4 z-50 grid w-[min(92vw,380px)] gap-3"
      >
        {toasts.map((toast) => (
          <div
            className={cn(
              "rounded-xl border-l-4 bg-surface p-4 shadow-xl",
              toneClasses[toast.tone],
            )}
            key={toast.id}
            role="status"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-bold">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-1 text-sm leading-6 text-muted">{toast.description}</p>
                ) : null}
              </div>
              <button
                aria-label="Dismiss notification"
                className="text-muted hover:text-foreground"
                onClick={() => removeToast(toast.id)}
                type="button"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
