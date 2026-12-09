import { Router } from 'express';
import bcrypt from 'bcrypt';
import { rateLimit } from 'express-rate-limit';
import { db } from '../db.js';
import { AppError } from '../errors.js';
import { createSession, deleteSession, requireAuth } from '../middleware/auth.js';

export const authRouter = Router();
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' } });

function credentials(body = {}, registering = false) {
  body = body || {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body.password;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new AppError(400, 'Please enter a valid email address.');
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new AppError(400, 'Password must have at least 8 characters and at most 72 bytes.');
  }
  if (registering && (!name || name.length > 80)) throw new AppError(400, 'Please enter a name between 1 and 80 characters.');
  return { email, password, name };
}

authRouter.post('/register', limit, async (req, res) => {
  const { email, password, name } = credentials(req.body, true);
  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    const { rows } = await db.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email', [name, email, passwordHash]);
    user = rows[0];
  } catch (error) {
    if (error.code === '23505') throw new AppError(409, 'An account with this email already exists. Please log in.');
    throw error;
  }
  await createSession(user.id, res);
  res.status(201).json({ user });
});

// A valid fallback hash keeps unknown-email logins on the same bcrypt path.
const fallbackHash = await bcrypt.hash('sweety-login-timing-placeholder', 12);

authRouter.post('/login', limit, async (req, res) => {
  const { email, password } = credentials(req.body);
  const { rows } = await db.query('SELECT id, name, email, password_hash FROM users WHERE email = $1', [email]);
  const user = rows[0];
  const matches = await bcrypt.compare(password, user?.password_hash || fallbackHash);
  if (!user || !matches) throw new AppError(401, 'Email or password is incorrect.');
  await createSession(user.id, res);
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

authRouter.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
authRouter.post('/logout', async (req, res) => { await deleteSession(req, res); res.status(204).end(); });
