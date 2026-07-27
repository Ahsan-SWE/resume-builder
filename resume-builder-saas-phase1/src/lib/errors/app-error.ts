export class AppError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details?: Readonly<Record<string, unknown>>;

  constructor({
    code,
    message,
    statusCode = 500,
    details,
  }: {
    code: string;
    message: string;
    statusCode?: number;
    details?: Readonly<Record<string, unknown>>;
  }) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}
