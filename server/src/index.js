import { app } from './app.js';
import { config } from './config.js';
import { db } from './db.js';

try {
  await db.query('SELECT id FROM users LIMIT 1');
  const server = app.listen(config.port, () => console.log(`Sweety API running at http://localhost:${config.port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => server.close(async () => { await db.end(); process.exit(0); }));
  }
} catch (error) {
  console.error('Could not start Sweety. Check DATABASE_URL and run npm run db:setup.', error.message);
  await db.end();
  process.exit(1);
}
