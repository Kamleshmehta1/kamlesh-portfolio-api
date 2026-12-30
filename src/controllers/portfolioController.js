import { Experience } from '../models/Experience.js';
import { Portfolio } from '../models/Portfolio.js';
import { Project } from '../models/Project.js';
import { SkillCategory } from '../models/SkillCategory.js';

const stripMeta = (doc) => {
  const { _id, __v, createdAt, updatedAt, order, ...rest } = doc;
  return rest;
};

export async function getPortfolio(_req, res, next) {
  try {
    const [base, projects, experience, skillCategories] = await Promise.all([
      Portfolio.findOne({ singletonKey: 'primary' }).lean(),
      Project.find().sort({ order: 1, createdAt: -1 }).lean(),
      Experience.find().sort({ order: 1, createdAt: 1 }).lean(),
      SkillCategory.find().sort({ order: 1, createdAt: 1 }).lean(),
    ]);

    if (!base) {
      return res.status(404).json({ error: 'Portfolio data is not seeded yet.' });
    }

    return res.json({
      schemaVersion: base.schemaVersion,
      lastUpdated: base.lastUpdated,
      profile: base.profile,
      stats: base.stats,
      projects: projects.map(stripMeta),
      experience: experience.map(stripMeta),
      skillCategories: skillCategories.map(stripMeta),
      education: base.education,
      githubConfig: base.githubConfig,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updatePortfolio(req, res, next) {
  try {
    const {
      schemaVersion,
      profile,
      stats,
      education,
      githubConfig,
      projects,
      experience,
      skillCategories,
    } = req.body || {};

    if (!profile || typeof profile !== 'object') {
      return res.status(400).json({ error: 'Valid profile object is required.' });
    }

    const lastUpdated = new Date().toISOString().slice(0, 10);

    await Portfolio.findOneAndUpdate(
      { singletonKey: 'primary' },
      {
        $set: {
          schemaVersion: Number(schemaVersion) || 3,
          lastUpdated,
          profile,
          stats: Array.isArray(stats) ? stats : [],
          education: Array.isArray(education) ? education : [],
          githubConfig: githubConfig && typeof githubConfig === 'object' ? githubConfig : {},
        },
      },
      { upsert: true, new: true }
    );

    if (Array.isArray(projects)) {
      await Project.deleteMany({});
      if (projects.length) {
        await Project.insertMany(projects.map((item, idx) => ({ ...item, order: idx })));
      }
    }

    if (Array.isArray(experience)) {
      await Experience.deleteMany({});
      if (experience.length) {
        await Experience.insertMany(experience.map((item, idx) => ({ ...item, order: idx })));
      }
    }

    if (Array.isArray(skillCategories)) {
      await SkillCategory.deleteMany({});
      if (skillCategories.length) {
        await SkillCategory.insertMany(skillCategories.map((item, idx) => ({ ...item, order: idx })));
      }
    }

    return res.json({ ok: true, lastUpdated });
  } catch (error) {
    return next(error);
  }
}
