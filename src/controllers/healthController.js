import { isDatabaseReady } from '../config/db.js';

export function getHealth(_req, res) {
  res.json({
    ok: true,
    database: isDatabaseReady() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
}
