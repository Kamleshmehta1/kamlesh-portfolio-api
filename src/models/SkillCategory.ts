import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const skillSchema = new Schema(
  {
    name: { type: String, required: true },
    level: { type: Number, min: 0, max: 100, default: 80 },
    appliedIn: { type: String, default: '' },
  },
  { _id: false }
);

const skillCategorySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    skills: { type: [skillSchema], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type SkillCategoryDocument = InferSchemaType<typeof skillCategorySchema>;
export const SkillCategory = mongoose.model('SkillCategory', skillCategorySchema);
