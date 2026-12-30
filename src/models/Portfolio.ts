import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const statSchema = new Schema(
  {
    id: { type: String, required: true },
    value: { type: String, required: true },
    label: { type: String, required: true },
    detail: { type: String, default: '' },
  },
  { _id: false }
);

const educationSchema = new Schema(
  {
    id: { type: String, required: true },
    degree: { type: String, required: true },
    specialization: { type: String, default: '' },
    institution: { type: String, required: true },
    period: { type: String, required: true },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const portfolioSchema = new Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    schemaVersion: { type: Number, default: 11 },
    lastUpdated: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    profile: { type: Schema.Types.Mixed, required: true },
    stats: { type: [statSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    githubConfig: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export type PortfolioDocument = InferSchemaType<typeof portfolioSchema>;
export const Portfolio = mongoose.model('Portfolio', portfolioSchema);
