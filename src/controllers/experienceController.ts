import type { NextFunction, Request, Response } from 'express';
import { Experience } from '../models/Experience.js';

export async function listExperience(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await Experience.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json(items.map(({ _id, __v, ...rest }) => rest));
  } catch (error) {
    next(error);
  }
}

export async function createExperience(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = (req.body ?? {}) as Record<string, unknown>;
    if (!payload.role || !payload.company || !payload.period) {
      res.status(400).json({ error: 'Role, company, and period are required.' });
      return;
    }
    const id = typeof payload.id === 'string' && payload.id ? payload.id : `exp-${Date.now()}`;
    const doc = await Experience.create({ ...payload, id });
    res.status(201).json(doc);
  } catch (error) {
    next(error);
  }
}

export async function updateExperience(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await Experience.findOneAndUpdate(
      { id: req.params.id },
      { $set: (req.body ?? {}) as Record<string, unknown> },
      { new: true, runValidators: true }
    );
    if (!doc) {
      res.status(404).json({ error: 'Experience record not found.' });
      return;
    }
    res.json(doc);
  } catch (error) {
    next(error);
  }
}

export async function deleteExperience(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await Experience.findOneAndDelete({ id: req.params.id });
    if (!doc) {
      res.status(404).json({ error: 'Experience record not found.' });
      return;
    }
    res.json({ ok: true, id: req.params.id });
  } catch (error) {
    next(error);
  }
}
