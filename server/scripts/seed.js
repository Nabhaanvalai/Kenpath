import bcrypt from 'bcrypt';
import { db } from '../src/db.js';
import { today, SLOTS, reportRange } from '../../shared/readings.js';

const email = (process.env.DEMO_EMAIL || 'demo@sweety.local').trim().toLowerCase();
const password = process.env.DEMO_PASSWORD || 'SweetyDemo123!';
if (password.length < 8 || Buffer.byteLength(password) > 72) throw new Error('DEMO_PASSWORD must be 8+ characters and at most 72 bytes.');
const client = await db.connect();
try {
  await client.query('BEGIN');
  // Never reset a password or overwrite readings when the seed is run again.
  await client.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING', ['Alex Morgan', email, await bcrypt.hash(password, 12)]);
  const { rows } = await client.query('SELECT id FROM users WHERE email = $1', [email]);
  const selected = today();
  const previous = reportRange(selected, 'monthly');
  const dates = [...new Set([previous.start, previous.end, `${selected.slice(0, 7)}-01`, selected])];
  for (const [day, date] of dates.entries()) {
    const slots = date === selected ? SLOTS.slice(0, 2) : SLOTS;
    for (const [index, slot] of slots.entries()) {
      await client.query('INSERT INTO readings (user_id, date, slot, value) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING', [rows[0].id, date, slot.value, [96, 138, 124, 116][index] + day * 2]);
    }
  }
  await client.query('COMMIT');
  console.log(`Demo data is ready for ${email}. Use the password from your .env file.`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally { client.release(); await db.end(); }
