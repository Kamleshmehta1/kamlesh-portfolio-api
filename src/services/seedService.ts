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

interface SeedOptions {
  force?: boolean;
}

function readSeedData(): SeedPortfolioShape {
  const seedFile = path.resolve(process.cwd(), 'src/data/seedPortfolio.json');
  return JSON.parse(fs.readFileSync(seedFile, 'utf8')) as SeedPortfolioShape;
}

export async function runSeed({ force = false }: SeedOptions = {}): Promise<void> {
  const data = readSeedData();
  const existingPortfolio = await Portfolio.findOne({ singletonKey: 'primary' }).lean();

  if (force || !existingPortfolio) {
    await Portfolio.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        $set: {
          schemaVersion: data.schemaVersion ?? 4,
          lastUpdated: data.lastUpdated ?? new Date().toISOString().slice(0, 10),
          profile: data.profile,
          stats: data.stats ?? [],
          education: data.education ?? [],
          githubConfig: data.githubConfig ?? {},
        },
      },
      { upsert: true }
    );
  }

  const projectCount = await Project.countDocuments();
  if (force || projectCount === 0) {
    await Project.deleteMany({});
    if (Array.isArray(data.projects) && data.projects.length > 0) {
      await Project.insertMany(data.projects.map((item, idx) => ({ ...item, order: idx })));
    }
  }

  const expCount = await Experience.countDocuments();
  if (force || expCount === 0) {
    await Experience.deleteMany({});
    if (Array.isArray(data.experience) && data.experience.length > 0) {
      await Experience.insertMany(data.experience.map((item, idx) => ({ ...item, order: idx })));
    }
  }

  const skillCount = await SkillCategory.countDocuments();
  if (force || skillCount === 0) {
    await SkillCategory.deleteMany({});
    if (Array.isArray(data.skillCategories) && data.skillCategories.length > 0) {
      await SkillCategory.insertMany(
        data.skillCategories.map((item, idx) => ({ ...item, order: idx }))
      );
    }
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
