import type { ReactElement, ReactNode } from "react";

type FormFieldProps = {
  id: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: ReactElement;
  action?: ReactNode;
};

export function FormField({
  id,
  label,
  description,
  error,
  required = false,
  children,
  action,
}: FormFieldProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="text-sm font-semibold" htmlFor={id}>
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-1 text-danger">
              *
            </span>
          ) : null}
        </label>
        {action}
      </div>
      {children}
      {description && !error ? (
        <p className="mt-2 text-xs leading-5 text-muted" id={`${id}-description`}>
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          className="mt-2 text-xs font-semibold text-danger"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
