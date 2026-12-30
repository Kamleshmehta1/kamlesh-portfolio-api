import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const adminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: 'Kamlesh Mehta', trim: true },
  },
  { timestamps: true }
);

export type AdminDocument = InferSchemaType<typeof adminSchema>;
export const Admin = mongoose.model('Admin', adminSchema);
