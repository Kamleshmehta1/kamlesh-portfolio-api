import mongoose from 'mongoose';

const metricSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortTitle: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: ['Enterprise', 'NPM / SDK', 'Fintech', 'Data Viz', 'IoT / Systems'],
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
    architecture: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    metrics: { type: [metricSchema], default: [] },
    tech: { type: [String], default: [] },
    featured: { type: Boolean, default: true },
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

export const Project = mongoose.model('Project', projectSchema);
