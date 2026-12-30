import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app.js';
import {
  PortfolioValidationError,
  validateAndNormalizePortfolioPayload,
} from '../services/portfolioStore.js';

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

  it('allows local preview port 4174 in non-production CORS', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://127.0.0.1:4174' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://127.0.0.1:4174');
  });

  it('blocks disallowed CORS origins cleanly without 500 error', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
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

describe('Portfolio validation before atomic save', () => {
  const seedPath = path.resolve(process.cwd(), 'src/data/seedPortfolio.json');
  const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as Record<string, unknown>;

  it('accepts seedPortfolio.json v10 with updated resume details, availability, no phone value, and generic experience', async () => {
    const normalized = await validateAndNormalizePortfolioPayload(seedData, '2026-12-30');
    assert.equal(normalized.schemaVersion, 10);
    assert.equal(normalized.profile.phone, '');
    assert.equal(normalized.profile.showPhone, false);
    assert.equal(normalized.profile.leetcodeSolved, '125+');
    assert.equal(normalized.projects?.length, 8);
    assert.equal(normalized.experience?.length, 4);
    assert.equal(normalized.skillCategories?.length, 7);

    const availability = normalized.profile.availability as Record<string, unknown>;
    assert.equal(availability?.status, 'actively_looking');
    assert.equal(availability?.visible, true);

    const expText = JSON.stringify(normalized.experience);
    assert.equal(/\b(CFRS|SFI|LDS)\b/.test(expText), false);

    const skillsText = JSON.stringify(normalized.skillCategories);
    assert.equal(skillsText.includes('ECharts'), true);
    assert.equal(skillsText.includes('React Router'), true);
    assert.equal(skillsText.includes('Swagger'), true);

    const hasSkillLevel = (normalized.skillCategories ?? []).some((cat) => {
      const skills = Array.isArray(cat.skills) ? cat.skills : [];
      return skills.some((skill) => 'level' in (skill as Record<string, unknown>));
    });
    assert.equal(hasSkillLevel, false);
  });

  it('rejects duplicate project ids before touching the database', async () => {
    const bad = {
      ...seedData,
      projects: [
        { id: 'dup', title: 'One', category: 'Enterprise', status: 'Production', visualType: 'cfrs' },
        { id: 'dup', title: 'Two', category: 'Enterprise', status: 'Production', visualType: 'sfi' },
      ],
    };
    await assert.rejects(
      () => validateAndNormalizePortfolioPayload(bad),
      (err: unknown) => err instanceof PortfolioValidationError && /Duplicate id/.test(err.message)
    );
  });

  it('rejects invalid enum values before touching the database', async () => {
    const bad = {
      ...seedData,
      projects: [
        { id: 'bad-cat', title: 'Bad', category: 'Invalid', status: 'Production', visualType: 'cfrs' },
      ],
    };
    await assert.rejects(
      () => validateAndNormalizePortfolioPayload(bad),
      (err: unknown) =>
        err instanceof PortfolioValidationError && /Invalid projects entry/.test(err.message)
    );
  });

  it('strips system fields and assigns sequential order', async () => {
    const normalized = await validateAndNormalizePortfolioPayload({
      profile: { name: 'Kamlesh', _id: 'abc', __v: 2 },
      projects: [
        {
          id: 'p1',
          title: 'First',
          category: 'Enterprise',
          status: 'Production',
          visualType: 'cfrs',
          _id: 'legacy-1',
          createdAt: '2026-01-01',
        },
      ],
    });
    assert.equal('_id' in normalized.profile, false);
    assert.equal('_id' in (normalized.projects?.[0] ?? {}), false);
    assert.equal('createdAt' in (normalized.projects?.[0] ?? {}), false);
    assert.equal(normalized.projects?.[0]?.order, 0);
  });
});
