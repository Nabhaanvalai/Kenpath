import pg from 'pg';
import { config } from './config.js';

// DATE is a calendar date, not a timestamp. Preserve YYYY-MM-DD in API responses.
pg.types.setTypeParser(1082, (value) => value);
export const db = new pg.Pool({ connectionString: config.databaseUrl, max: 10, connectionTimeoutMillis: 5000 });
db.on('error', (error) => console.error('Database connection error:', error.message));
