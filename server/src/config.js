import dotenv from 'dotenv';

dotenv.config({ path: new URL('../../.env', import.meta.url), quiet: true });

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing. Copy .env.example to .env and configure PostgreSQL.');

export const config = {
  databaseUrl: process.env.DATABASE_URL,
  port: Number(process.env.PORT || 4000),
  origin: new URL(process.env.APP_ORIGIN || 'http://localhost:5173').origin,
  production: process.env.NODE_ENV === 'production',
};
