import { Experience } from '../models/Experience.js';

export async function listExperience(_req, res, next) {
  try {
    const items = await Experience.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json(items.map(({ _id, __v, ...rest }) => rest));
  } catch (error) {
    next(error);
  }
}

export async function createExperience(req, res, next) {
  try {
    const payload = req.body || {};
    if (!payload.role || !payload.company || !payload.period) {
      return res.status(400).json({ error: 'Role, company, and period are required.' });
    }
    const id = payload.id || `exp-${Date.now()}`;
    const doc = await Experience.create({ ...payload, id });
    return res.status(201).json(doc);
  } catch (error) {
    return next(error);
  }
}

export async function updateExperience(req, res, next) {
  try {
    const doc = await Experience.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body || {} },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Experience record not found.' });
    return res.json(doc);
  } catch (error) {
    return next(error);
  }
}

export async function deleteExperience(req, res, next) {
  try {
    const doc = await Experience.findOneAndDelete({ id: req.params.id });
    if (!doc) return res.status(404).json({ error: 'Experience record not found.' });
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
}
