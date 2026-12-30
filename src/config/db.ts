import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase(): Promise<mongoose.Connection> {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is required');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection;
}

export function isDatabaseReady(): boolean {
  return mongoose.connection.readyState === 1;
}
