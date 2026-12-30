import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { runSeed } from '../services/seedService.js';

connectDatabase()
  .then(() => runSeed({ force: true }))
  .then(() => {
    console.log('Portfolio seed completed.');
  })
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Seed failed:', message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
