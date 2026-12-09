import { Router } from 'express';
import { db } from '../db.js';
import { AppError } from '../errors.js';
import { requireAuth } from '../middleware/auth.js';
import { dateError, readingErrors, SLOTS } from '../../../shared/readings.js';

export const readingsRouter = Router();
readingsRouter.use(requireAuth);

function validatedReading(body) {
  const fields = readingErrors(body || {});
  if (Object.keys(fields).length) throw new AppError(400, Object.values(fields)[0], fields);
  return { date: body.date, slot: body.slot, value: body.value };
}

function readingId(id) {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) throw new AppError(400, 'Invalid reading ID.');
  return id;
}

function duplicateError(error, slot) {
  if (error.code === '23505') {
    const message = `You already have an ${SLOTS.find((item) => item.value === slot).label} reading for this date.`;
    throw new AppError(409, message, { slot: message });
  }
  throw error;
}

readingsRouter.get('/', async (req, res) => {
  const error = dateError(req.query.date);
  if (error) throw new AppError(400, error);
  const { rows } = await db.query('SELECT id, date, slot, value FROM readings WHERE user_id = $1 AND date = $2 ORDER BY id', [req.user.id, req.query.date]);
  res.json({ readings: rows });
});

readingsRouter.post('/', async (req, res) => {
  const { date, slot, value } = validatedReading(req.body);
  const { rows: count } = await db.query('SELECT COUNT(*)::int AS count FROM readings WHERE user_id = $1 AND date = $2', [req.user.id, date]);
  if (count[0].count >= 4) throw new AppError(409, 'You can add only 4 readings per day.');
  // The four allowed slots + UNIQUE(user_id, date, slot) also enforce the cap under concurrency.
  try {
    const { rows } = await db.query('INSERT INTO readings (user_id, date, slot, value) VALUES ($1, $2, $3, $4) RETURNING id, date, slot, value', [req.user.id, date, slot, value]);
    res.status(201).json({ reading: rows[0] });
  } catch (error) { duplicateError(error, slot); }
});

readingsRouter.put('/:id', async (req, res) => {
  const id = readingId(req.params.id);
  const { date, slot, value } = validatedReading(req.body);
  try {
    const { rows } = await db.query('UPDATE readings SET date = $1, slot = $2, value = $3 WHERE id = $4 AND user_id = $5 RETURNING id, date, slot, value', [date, slot, value, id, req.user.id]);
    if (!rows[0]) throw new AppError(404, 'Reading not found.');
    res.json({ reading: rows[0] });
  } catch (error) { duplicateError(error, slot); }
});

readingsRouter.delete('/:id', async (req, res) => {
  const { rowCount } = await db.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [readingId(req.params.id), req.user.id]);
  if (!rowCount) throw new AppError(404, 'Reading not found.');
  res.status(204).end();
});
