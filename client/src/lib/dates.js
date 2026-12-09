export function formatDate(date, options = {}) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', ...options, timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`));
}
