export const SLOTS = [
  { value: 'morning', label: 'Morning (fasting)', hint: 'Before your first meal' },
  { value: 'after_breakfast', label: 'After breakfast', hint: 'Your morning check-in' },
  { value: 'after_lunch', label: 'After lunch', hint: 'Your afternoon check-in' },
  { value: 'after_dinner', label: 'After dinner', hint: 'Your evening check-in' },
];

// One explicit timezone keeps calendar dates consistent between browser and API.
export const TIME_ZONE = 'Asia/Kolkata';
export function today() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

export function dateError(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Please select a valid date.';
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || date < '1900-01-01') {
    return 'Please select a valid date from 1900 onwards.';
  }
  if (date > today()) return 'Date cannot be in the future.';
  return null;
}

export function readingErrors({ date, slot, value } = {}) {
  const errors = {};
  const invalidDate = dateError(date);
  if (invalidDate) errors.date = invalidDate;
  if (!SLOTS.some((item) => item.value === slot)) errors.slot = 'Please select a valid time slot.';
  if (value === '' || value === null || value === undefined) errors.value = 'Please enter a glucose value.';
  else if (typeof value !== 'number' || !Number.isInteger(value) || value < 40 || value > 600) {
    errors.value = 'Value must be a whole number between 40 and 600 mg/dl.';
  }
  return errors;
}

export function reportRange(date, type) {
  const first = `${date.slice(0, 7)}-01`;
  if (type === 'daily') return { start: date, end: date };
  if (type === 'mtd') return { start: first, end: date };
  const previousEnd = new Date(`${first}T00:00:00Z`);
  previousEnd.setUTCDate(0);
  const end = previousEnd.toISOString().slice(0, 10);
  return { start: `${end.slice(0, 7)}-01`, end };
}
