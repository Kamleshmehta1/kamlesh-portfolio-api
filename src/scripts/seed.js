import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Experience } from '../models/Experience.js';
import { Portfolio } from '../models/Portfolio.js';
import { Project } from '../models/Project.js';
import { SkillCategory } from '../models/SkillCategory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedFile = path.resolve(__dirname, '../data/seedPortfolio.json');

async function seed() {
  await connectDatabase();

  const raw = fs.readFileSync(seedFile, 'utf8');
  const data = JSON.parse(raw);

  await Portfolio.findOneAndUpdate(
    { singletonKey: 'primary' },
    {
      $set: {
        schemaVersion: data.schemaVersion || 3,
        lastUpdated: data.lastUpdated || new Date().toISOString().slice(0, 10),
        profile: data.profile,
        stats: data.stats || [],
        education: data.education || [],
        githubConfig: data.githubConfig || {},
      },
    },
    { upsert: true }
  );

  await Project.deleteMany({});
  if (Array.isArray(data.projects) && data.projects.length) {
    await Project.insertMany(data.projects.map((item, idx) => ({ ...item, order: idx })));
  }

  await Experience.deleteMany({});
  if (Array.isArray(data.experience) && data.experience.length) {
    await Experience.insertMany(data.experience.map((item, idx) => ({ ...item, order: idx })));
  }

  await SkillCategory.deleteMany({});
  if (Array.isArray(data.skillCategories) && data.skillCategories.length) {
    await SkillCategory.insertMany(data.skillCategories.map((item, idx) => ({ ...item, order: idx })));
  }

  if (env.adminEmail && env.adminPassword) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 10);
    await Admin.findOneAndUpdate(
      { email: env.adminEmail },
      { $set: { email: env.adminEmail, passwordHash, name: data.profile?.name || 'Admin' } },
      { upsert: true }
    );
    console.log(`Seeded admin account: ${env.adminEmail}`);
  } else {
    console.log('Skipped admin seed (set ADMIN_EMAIL and ADMIN_PASSWORD to create admin).');
  }

  console.log('Portfolio seed completed.');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
