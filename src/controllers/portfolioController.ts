import type { NextFunction, Request, Response } from 'express';
import { Experience } from '../models/Experience.js';
import { Portfolio } from '../models/Portfolio.js';
import { Project } from '../models/Project.js';
import { SkillCategory } from '../models/SkillCategory.js';

function stripMeta<T extends Record<string, unknown>>(doc: T): Omit<T, '_id' | '__v' | 'createdAt' | 'updatedAt' | 'order'> {
  const { _id, __v, createdAt, updatedAt, order, ...rest } = doc;
  return rest;
}

export async function getPortfolio(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const [base, projects, experience, skillCategories] = await Promise.all([
      Portfolio.findOne({ singletonKey: 'primary' }).lean(),
      Project.find().sort({ order: 1, createdAt: -1 }).lean(),
      Experience.find().sort({ order: 1, createdAt: 1 }).lean(),
      SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean(),
    ]);

    if (!base) {
      res.status(404).json({ error: 'Portfolio data is not seeded yet.' });
      return;
    }

    res.json({
      schemaVersion: base.schemaVersion,
      lastUpdated: base.lastUpdated,
      profile: base.profile,
      stats: base.stats,
      projects: projects.map((doc) => stripMeta(doc as unknown as Record<string, unknown>)),
      experience: experience.map((doc) => stripMeta(doc as unknown as Record<string, unknown>)),
      skillCategories: skillCategories.map((doc) =>
        stripMeta(doc as unknown as Record<string, unknown>)
      ),
      education: base.education,
      githubConfig: base.githubConfig,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePortfolio(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const profile = body.profile;

    if (!profile || typeof profile !== 'object') {
      res.status(400).json({ error: 'Valid profile object is required.' });
      return;
    }

    const lastUpdated = new Date().toISOString().slice(0, 10);

    await Portfolio.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        $set: {
          schemaVersion: Number(body.schemaVersion) || 4,
          lastUpdated,
          profile,
          stats: Array.isArray(body.stats) ? body.stats : [],
          education: Array.isArray(body.education) ? body.education : [],
          githubConfig:
            body.githubConfig && typeof body.githubConfig === 'object' ? body.githubConfig : {},
        },
      },
      { upsert: true, new: true }
    );

    if (Array.isArray(body.projects)) {
      await Project.deleteMany({});
      if (body.projects.length > 0) {
        await Project.insertMany(
          (body.projects as Array<Record<string, unknown>>).map((item, idx) => ({
            ...item,
            order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.experience)) {
      await Experience.deleteMany({});
      if (body.experience.length > 0) {
        await Experience.insertMany(
          (body.experience as Array<Record<string, unknown>>).map((item, idx) => ({
            ...item,
            order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.skillCategories)) {
      await SkillCategory.deleteMany({});
      if (body.skillCategories.length > 0) {
        await SkillCategory.insertMany(
          (body.skillCategories as Array<Record<string, unknown>>).map((item, idx) => ({
            ...item,
            order: idx,
          }))
        );
      }
    }

    res.json({ ok: true, lastUpdated });
  } catch (error) {
    next(error);
  }
}
