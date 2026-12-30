import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, default: 'Kamlesh Mehta', trim: true },
  },
  { timestamps: true }
);

export const Admin = mongoose.model('Admin', adminSchema);
