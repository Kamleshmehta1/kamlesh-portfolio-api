import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const experienceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: '' },
    period: { type: String, required: true },
    badge: { type: String, default: '' },
    summary: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    tech: { type: [String], default: [] },
    isCurrent: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type ExperienceDocument = InferSchemaType<typeof experienceSchema>;
export const Experience = mongoose.model('Experience', experienceSchema);
