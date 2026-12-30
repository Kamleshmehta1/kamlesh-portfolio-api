import { Project } from '../models/Project.js';

export async function listProjects(_req, res, next) {
  try {
    const items = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json(items.map(({ _id, __v, ...rest }) => rest));
  } catch (error) {
    next(error);
  }
}

export async function createProject(req, res, next) {
  try {
    const payload = req.body || {};
    if (!payload.title) {
      return res.status(400).json({ error: 'Project title is required.' });
    }
    const id = payload.id || `proj-${Date.now()}`;
    const doc = await Project.create({ ...payload, id });
    return res.status(201).json(doc);
  } catch (error) {
    return next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const doc = await Project.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body || {} },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Project not found.' });
    return res.json(doc);
  } catch (error) {
    return next(error);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const doc = await Project.findOneAndDelete({ id: req.params.id });
    if (!doc) return res.status(404).json({ error: 'Project not found.' });
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
}
