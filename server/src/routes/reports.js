import { Router } from 'express';
import { db } from '../db.js';
import { AppError } from '../errors.js';
import { requireAuth } from '../middleware/auth.js';
import { dateError, reportRange } from '../../../shared/readings.js';

export const reportsRouter = Router();
reportsRouter.use(requireAuth);
reportsRouter.get('/', async (req, res) => {
  const { date, type = 'daily' } = req.query;
  const error = dateError(date);
  if (error) throw new AppError(400, error);
  if (!['daily', 'mtd', 'monthly'].includes(type)) throw new AppError(400, 'Please select a valid report type.');
  const range = reportRange(date, type);
  const { rows } = await db.query(`
    SELECT COUNT(*)::int AS count, MAX(value) AS highest, MIN(value) AS lowest,
      ROUND(AVG(value), 1)::float AS average
    FROM readings WHERE user_id = $1 AND date BETWEEN $2 AND $3
  `, [req.user.id, range.start, range.end]);
  res.json({ type, ...range, ...rows[0] });
});
