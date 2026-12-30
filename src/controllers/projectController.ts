import type { NextFunction, Request, Response } from 'express';
import { Project } from '../models/Project.js';

export async function listProjects(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const items = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json(items.map(({ _id, __v, ...rest }) => rest));
  } catch (error) {
    next(error);
  }
}

export async function createProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = (req.body ?? {}) as Record<string, unknown>;
    if (!payload.title) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const id = typeof payload.id === 'string' && payload.id ? payload.id : `proj-${Date.now()}`;
    const doc = await Project.create({ ...payload, id });
    res.status(201).json(doc);
  } catch (error) {
    next(error);
  }
}

export async function updateProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await Project.findOneAndUpdate(
      { id: req.params.id },
      { $set: (req.body ?? {}) as Record<string, unknown> },
      { new: true, runValidators: true }
    );
    if (!doc) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json(doc);
  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const doc = await Project.findOneAndDelete({ id: req.params.id });
    if (!doc) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ ok: true, id: req.params.id });
  } catch (error) {
    next(error);
  }
}
