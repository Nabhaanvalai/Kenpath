import { createHash, randomBytes } from 'node:crypto';
import { db } from '../db.js';
import { config } from '../config.js';
import { AppError } from '../errors.js';

const cookieName = 'sweety_session';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: config.production, path: '/' };
const hash = (token) => createHash('sha256').update(token).digest('hex');

export async function createSession(userId, res) {
  const token = randomBytes(32).toString('hex');
  await db.query('DELETE FROM sessions WHERE expires_at <= NOW()');
  await db.query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, NOW() + INTERVAL \'7 days\')', [hash(token), userId]);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

export async function requireAuth(req, res, next) {
  const token = req.cookies[cookieName];
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw new AppError(401, 'Please log in to continue.');
  const { rows } = await db.query(`
    SELECT u.id, u.name, u.email FROM sessions s
    JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > NOW()
  `, [hash(token)]);
  if (!rows[0]) throw new AppError(401, 'Your session has expired. Please log in again.');
  req.user = rows[0];
  next();
}

export async function deleteSession(req, res) {
  const token = req.cookies[cookieName];
  if (typeof token === 'string') await db.query('DELETE FROM sessions WHERE token_hash = $1', [hash(token)]);
  res.clearCookie(cookieName, cookieOptions);
}
