export function notFound(_req, res) {
  res.status(404).json({ error: 'Route not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'A record with that identifier already exists.' });
  }

  if (err?.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  const status = err?.statusCode || 500;
  const message = status >= 500 ? 'Internal server error.' : err.message;
  res.status(status).json({ error: message });
}
