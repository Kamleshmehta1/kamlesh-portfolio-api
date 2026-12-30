import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const portfolioBackupSchema = new Schema(
  {
    reason: { type: String, required: true, trim: true },
    sourceSchemaVersion: { type: Number, required: true },
    targetSchemaVersion: { type: Number, required: true },
    snapshot: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export type PortfolioBackupDocument = InferSchemaType<typeof portfolioBackupSchema>;
export const PortfolioBackup = mongoose.model('PortfolioBackup', portfolioBackupSchema);
