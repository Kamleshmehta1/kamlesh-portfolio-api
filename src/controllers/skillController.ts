import type { NextFunction, Request, Response } from 'express';
import { SkillCategory } from '../models/SkillCategory.js';

export async function listSkillCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json(items.map(({ _id, __v, ...rest }) => rest));
  } catch (error) {
    next(error);
  }
}

export async function createSkillCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = (req.body ?? {}) as Record<string, unknown>;
    if (!payload.name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const id = typeof payload.id === 'string' && payload.id ? payload.id : `skill-${Date.now()}`;
    const doc = await SkillCategory.create({ ...payload, id });
    res.status(201).json(doc);
  } catch (error) {
    next(error);
  }
}

export async function updateSkillCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doc = await SkillCategory.findOneAndUpdate(
      { id: req.params.id },
      { $set: (req.body ?? {}) as Record<string, unknown> },
      { new: true, runValidators: true }
    );
    if (!doc) {
      res.status(404).json({ error: 'Skill category not found.' });
      return;
    }
    res.json(doc);
  } catch (error) {
    next(error);
  }
}

export async function deleteSkillCategory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doc = await SkillCategory.findOneAndDelete({ id: req.params.id });
    if (!doc) {
      res.status(404).json({ error: 'Skill category not found.' });
      return;
    }
    res.json({ ok: true, id: req.params.id });
  } catch (error) {
    next(error);
  }
}
