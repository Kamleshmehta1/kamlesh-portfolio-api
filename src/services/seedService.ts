import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Experience } from '../models/Experience.js';
import { Portfolio } from '../models/Portfolio.js';
import { Project } from '../models/Project.js';
import { SkillCategory } from '../models/SkillCategory.js';
import type { SeedPortfolioShape } from '../types/domain.js';
import {
  savePortfolioAtomic,
  validateAndNormalizePortfolioPayload,
} from './portfolioStore.js';

interface SeedOptions {
  force?: boolean;
}

function readSeedData(): SeedPortfolioShape {
  const seedFile = path.resolve(process.cwd(), 'src/data/seedPortfolio.json');
  return JSON.parse(fs.readFileSync(seedFile, 'utf8')) as SeedPortfolioShape;
}

async function readCurrentSnapshot(existingPortfolio: Record<string, unknown>) {
  const [projects, experience, skillCategories] = await Promise.all([
    Project.find().sort({ order: 1, createdAt: -1 }).lean(),
    Experience.find().sort({ order: 1, createdAt: 1 }).lean(),
    SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean(),
  ]);

  return {
    portfolio: existingPortfolio,
    projects,
    experience,
    skillCategories,
  };
}

export async function runSeed({ force = false }: SeedOptions = {}): Promise<void> {
  const data = readSeedData();
  const targetVersion = Number(data.schemaVersion) || 10;
  const existingPortfolio = await Portfolio.findOne({ singletonKey: 'primary' }).lean();
  const currentVersion = Number(existingPortfolio?.schemaVersion ?? 0);

  const shouldSeedOrMigrate =
    force || !existingPortfolio || currentVersion < targetVersion;

  if (shouldSeedOrMigrate) {
    const normalized = await validateAndNormalizePortfolioPayload(data, data.lastUpdated);
    const backup = existingPortfolio
      ? {
          reason: force ? 'pre-force-seed' : `pre-v${targetVersion}-migration`,
          sourceSchemaVersion: currentVersion,
          targetSchemaVersion: targetVersion,
          snapshot: await readCurrentSnapshot(existingPortfolio as unknown as Record<string, unknown>),
        }
      : undefined;

    await savePortfolioAtomic(normalized, backup);
  }

  if (env.adminEmail && env.adminPassword) {
    const existingAdmin = await Admin.findOne({ email: env.adminEmail }).lean();
    if (force || !existingAdmin) {
      const passwordHash = await bcrypt.hash(env.adminPassword, 10);
      await Admin.findOneAndUpdate(
        { email: env.adminEmail },
        {
          $set: {
            email: env.adminEmail,
            passwordHash,
            name: typeof data.profile?.name === 'string' ? data.profile.name : 'Admin',
          },
        },
        { upsert: true }
      );
    }
  }
}
