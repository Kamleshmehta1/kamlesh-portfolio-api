import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    read: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
    emailProvider: { type: String, default: 'none' },
  },
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema);
