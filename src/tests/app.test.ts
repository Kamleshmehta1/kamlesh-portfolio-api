import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app.js';

let server: http.Server;
let baseUrl = '';

before(async () => {
  const app = createApp();
  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (address && typeof address === 'object') {
    baseUrl = `http://127.0.0.1:${address.port}`;
  }
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe('Portfolio API smoke checks', () => {
  it('returns health payload with ok=true', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { ok: boolean; database: string };
    assert.equal(body.ok, true);
    assert.ok(['connected', 'disconnected'].includes(body.database));
  });

  it('returns 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
  });

  it('blocks unauthenticated access to admin inbox', async () => {
    const res = await fetch(`${baseUrl}/api/messages`);
    assert.ok([401, 500].includes(res.status));
  });

  it('blocks unauthenticated updates to portfolio', async () => {
    const res = await fetch(`${baseUrl}/api/portfolio`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: {} }),
    });
    assert.ok([401, 500].includes(res.status));
  });

  it('rejects invalid contact payload cleanly', async () => {
    const res = await fetch(`${baseUrl}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '', email: 'bad', message: '' }),
    });
    assert.equal(res.status, 400);
  });

  it('silently accepts honeypot spam submissions without touching DB', async () => {
    const res = await fetch(`${baseUrl}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        message: 'spam',
        website: 'https://spam.example',
      }),
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { ok: boolean; emailSent: boolean };
    assert.equal(body.ok, true);
    assert.equal(body.emailSent, false);
  });
});
