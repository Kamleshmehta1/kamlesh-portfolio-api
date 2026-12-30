import { SkillCategory } from '../models/SkillCategory.js';

export async function listSkillCategories(_req, res, next) {
  try {
    const items = await SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json(items.map(({ _id, __v, ...rest }) => rest));
  } catch (error) {
    next(error);
  }
}

export async function createSkillCategory(req, res, next) {
  try {
    const payload = req.body || {};
    if (!payload.name) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    const id = payload.id || `skill-${Date.now()}`;
    const doc = await SkillCategory.create({ ...payload, id });
    return res.status(201).json(doc);
  } catch (error) {
    return next(error);
  }
}

export async function updateSkillCategory(req, res, next) {
  try {
    const doc = await SkillCategory.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body || {} },
      { new: true, runValidators: true }
    );
    if (!doc) return res.status(404).json({ error: 'Skill category not found.' });
    return res.json(doc);
  } catch (error) {
    return next(error);
  }
}

export async function deleteSkillCategory(req, res, next) {
  try {
    const doc = await SkillCategory.findOneAndDelete({ id: req.params.id });
    if (!doc) return res.status(404).json({ error: 'Skill category not found.' });
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
}
