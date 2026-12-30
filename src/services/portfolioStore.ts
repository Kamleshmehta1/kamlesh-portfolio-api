import mongoose, { type ClientSession, type Model } from 'mongoose';
import { Experience } from '../models/Experience.js';
import { Portfolio } from '../models/Portfolio.js';
import { PortfolioBackup } from '../models/PortfolioBackup.js';
import { Project } from '../models/Project.js';
import { SkillCategory } from '../models/SkillCategory.js';

type PlainRecord = Record<string, unknown>;

export interface NormalizedPortfolioPayload {
  schemaVersion: number;
  lastUpdated: string;
  profile: PlainRecord;
  stats: Array<PlainRecord>;
  education: Array<PlainRecord>;
  githubConfig: PlainRecord;
  projects?: Array<PlainRecord & { id: string; order: number }>;
  experience?: Array<PlainRecord & { id: string; order: number }>;
  skillCategories?: Array<PlainRecord & { id: string; order: number }>;
}

export interface BackupSnapshotInput {
  reason: string;
  sourceSchemaVersion: number;
  targetSchemaVersion: number;
  snapshot: PlainRecord;
}

export class PortfolioValidationError extends Error {
  status: number;

  constructor(message: string) {
    super(message);
    this.name = 'PortfolioValidationError';
    this.status = 400;
  }
}

function isPlainObject(value: unknown): value is PlainRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stripSystemFields(doc: PlainRecord): PlainRecord {
  const { _id, __v, createdAt, updatedAt, ...rest } = doc;
  return rest;
}

function normalizeCollectionItems(
  rawItems: unknown,
  label: string
): Array<PlainRecord & { id: string; order: number }> {
  if (!Array.isArray(rawItems)) {
    throw new PortfolioValidationError(`${label} must be an array.`);
  }

  const seenIds = new Set<string>();
  return rawItems.map((entry, idx) => {
    if (!isPlainObject(entry)) {
      throw new PortfolioValidationError(`Every ${label} entry must be an object.`);
    }

    const cleaned = stripSystemFields(entry);
    const id = typeof cleaned.id === 'string' ? cleaned.id.trim() : '';
    if (!id) {
      throw new PortfolioValidationError(`Every ${label} entry must include a valid id.`);
    }
    if (seenIds.has(id)) {
      throw new PortfolioValidationError(`Duplicate id "${id}" found in ${label}.`);
    }
    seenIds.add(id);

    return { ...cleaned, id, order: idx };
  });
}

async function validateDocuments<T>(
  model: Model<T>,
  items: Array<PlainRecord>,
  label: string
): Promise<void> {
  for (const item of items) {
    const doc = new model(item);
    try {
      await doc.validate();
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Invalid document shape.';
      throw new PortfolioValidationError(`Invalid ${label} entry: ${detail}`);
    }
  }
}

export async function validateAndNormalizePortfolioPayload(
  rawBody: unknown,
  fallbackLastUpdated?: string
): Promise<NormalizedPortfolioPayload> {
  if (!isPlainObject(rawBody)) {
    throw new PortfolioValidationError('Valid portfolio payload is required.');
  }

  if (!isPlainObject(rawBody.profile)) {
    throw new PortfolioValidationError('Valid profile object is required.');
  }

  if (rawBody.stats !== undefined && !Array.isArray(rawBody.stats)) {
    throw new PortfolioValidationError('Stats must be an array.');
  }
  if (rawBody.education !== undefined && !Array.isArray(rawBody.education)) {
    throw new PortfolioValidationError('Education must be an array.');
  }

  const schemaVersion = Number(rawBody.schemaVersion) || 10;
  const lastUpdated =
    typeof fallbackLastUpdated === 'string' && fallbackLastUpdated.trim()
      ? fallbackLastUpdated.trim()
      : new Date().toISOString().slice(0, 10);

  const payload: NormalizedPortfolioPayload = {
    schemaVersion,
    lastUpdated,
    profile: stripSystemFields(rawBody.profile),
    stats: Array.isArray(rawBody.stats) ? (rawBody.stats as Array<PlainRecord>) : [],
    education: Array.isArray(rawBody.education) ? (rawBody.education as Array<PlainRecord>) : [],
    githubConfig: isPlainObject(rawBody.githubConfig) ? stripSystemFields(rawBody.githubConfig) : {},
  };

  await validateDocuments(
    Portfolio,
    [
      {
        singletonKey: 'primary',
        schemaVersion: payload.schemaVersion,
        lastUpdated: payload.lastUpdated,
        profile: payload.profile,
        stats: payload.stats,
        education: payload.education,
        githubConfig: payload.githubConfig,
      },
    ],
    'portfolio'
  );

  if (rawBody.projects !== undefined) {
    const projects = normalizeCollectionItems(rawBody.projects, 'projects');
    if (projects.some((item) => typeof item.title !== 'string' || !item.title.trim())) {
      throw new PortfolioValidationError('Every project must include a valid title.');
    }
    await validateDocuments(Project, projects, 'projects');
    payload.projects = projects;
  }

  if (rawBody.experience !== undefined) {
    const experience = normalizeCollectionItems(rawBody.experience, 'experience');
    if (
      experience.some(
        (item) =>
          typeof item.role !== 'string' ||
          !item.role.trim() ||
          typeof item.company !== 'string' ||
          !item.company.trim()
      )
    ) {
      throw new PortfolioValidationError('Every experience entry must include role and company.');
    }
    await validateDocuments(Experience, experience, 'experience');
    payload.experience = experience;
  }

  if (rawBody.skillCategories !== undefined) {
    const skillCategories = normalizeCollectionItems(rawBody.skillCategories, 'skillCategories');
    if (skillCategories.some((item) => typeof item.name !== 'string' || !item.name.trim())) {
      throw new PortfolioValidationError('Every skill category must include a valid name.');
    }
    await validateDocuments(SkillCategory, skillCategories, 'skillCategories');
    payload.skillCategories = skillCategories;
  }

  return payload;
}

async function syncCollectionAtomic<T>(
  model: Model<T>,
  items: Array<PlainRecord & { id: string; order: number }>,
  session: ClientSession
): Promise<void> {
  if (items.length === 0) {
    await model.deleteMany({}, { session });
    return;
  }

  const now = new Date();
  const incomingIds = items.map((item) => item.id);
  const operations = items.map((item) => ({
    updateOne: {
      filter: { id: item.id },
      update: {
        $set: { ...item, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      upsert: true,
    },
  }));

  await model.bulkWrite(operations as never, { session, ordered: true });
  await model.deleteMany({ id: { $nin: incomingIds } }, { session });
}

export async function savePortfolioAtomic(
  payload: NormalizedPortfolioPayload,
  backup?: BackupSnapshotInput
): Promise<void> {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      if (backup) {
        await PortfolioBackup.create([backup], { session });
      }

      await Portfolio.findOneAndUpdate(
        { singletonKey: 'primary' },
        {
          $set: {
            schemaVersion: payload.schemaVersion,
            lastUpdated: payload.lastUpdated,
            profile: payload.profile,
            stats: payload.stats,
            education: payload.education,
            githubConfig: payload.githubConfig,
          },
        },
        { upsert: true, new: true, runValidators: true, session }
      );

      if (payload.projects !== undefined) {
        await syncCollectionAtomic(Project, payload.projects, session);
      }

      if (payload.experience !== undefined) {
        await syncCollectionAtomic(Experience, payload.experience, session);
      }

      if (payload.skillCategories !== undefined) {
        await syncCollectionAtomic(SkillCategory, payload.skillCategories, session);
      }
    });
  } finally {
    await session.endSession();
  }
}
