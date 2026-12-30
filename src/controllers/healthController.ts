import type { Request, Response } from 'express';
import { isDatabaseReady } from '../config/db.js';

export function getHealth(_req: Request, res: Response): void {
  res.json({
    ok: true,
    database: isDatabaseReady() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
}
