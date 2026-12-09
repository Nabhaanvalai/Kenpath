import { readFile } from 'node:fs/promises';
import { db } from '../src/db.js';

try {
  await db.query(await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8'));
  console.log('Database tables are ready.');
} finally { await db.end(); }
