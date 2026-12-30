import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { runSeed } from './services/seedService.js';

async function startServer() {
  await connectDatabase();
  await runSeed({ force: false });
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Portfolio API running on port ${env.port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
