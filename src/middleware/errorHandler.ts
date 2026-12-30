import type { NextFunction, Request, Response } from 'express';

interface AppError extends Error {
  statusCode?: number;
  code?: number;
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Route not found.' });
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err.code === 11000) {
    res.status(409).json({ error: 'A record with that identifier already exists.' });
    return;
  }

  if (err.name === 'ValidationError') {
    res.status(400).json({ error: err.message });
    return;
  }

  const status = err.statusCode ?? 500;
  const message = status >= 500 ? 'Internal server error.' : err.message;
  res.status(status).json({ error: message });
}
