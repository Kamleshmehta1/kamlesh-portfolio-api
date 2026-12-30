import type { NextFunction, Request, Response } from 'express';
import { Experience } from '../models/Experience.js';
import { Portfolio } from '../models/Portfolio.js';
import { Project } from '../models/Project.js';
import { SkillCategory } from '../models/SkillCategory.js';
import {
  PortfolioValidationError,
  savePortfolioAtomic,
  validateAndNormalizePortfolioPayload,
} from '../services/portfolioStore.js';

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
    const normalized = await validateAndNormalizePortfolioPayload(req.body);
    await savePortfolioAtomic(normalized);
    res.json({
      ok: true,
      lastUpdated: normalized.lastUpdated,
      schemaVersion: normalized.schemaVersion,
    });
  } catch (error) {
    if (error instanceof PortfolioValidationError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    next(error);
  }
}
