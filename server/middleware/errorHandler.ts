import type { NextFunction, Request, Response } from 'express';

interface HttpError extends Error {
  statusCode?: number;
  code?: number;
  name: string;
  errors?: Record<string, { message: string }>;
}

export function errorHandler(
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let errors: Record<string, string> | undefined;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid application ID format.';
  } else if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed for application fields.';
    errors = {};
    for (const [key, val] of Object.entries(err.errors)) {
      errors[key] = val.message;
    }
  } else if (err instanceof SyntaxError && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON in request body.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}
