import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const metricSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortTitle: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: ['Enterprise', 'NPM Library', 'NPM / SDK', 'Fintech', 'Data Viz', 'IoT / Systems'],
      default: 'Enterprise',
    },
    status: {
      type: String,
      enum: ['Production', 'Published', 'Enterprise', 'Delivered', 'Upcoming'],
      default: 'Delivered',
    },
    company: { type: String, default: '' },
    period: { type: String, default: '' },
    summary: { type: String, default: '' },
    problem: { type: String, default: '' },
    contribution: { type: String, default: '' },
    architecture: { type: String, default: '' },
    challenges: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    metrics: { type: [metricSchema], default: [] },
    tech: { type: [String], default: [] },
    featured: { type: Boolean, default: true },
    visible: { type: Boolean, default: true },
    previewImageUrl: { type: String, default: '' },
    previewCaption: { type: String, default: '' },
    visualType: {
      type: String,
      enum: ['cfrs', 'sfi', 'lds', 'ems', 'scanner', 'payment', 'chart', 'iot'],
      default: 'cfrs',
    },
    liveUrl: { type: String, default: '' },
    repoUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type ProjectDocument = InferSchemaType<typeof projectSchema>;
export const Project = mongoose.model('Project', projectSchema);
