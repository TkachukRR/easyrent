const DAY = 24 * 60 * 60 * 1000;

const price = new Intl.NumberFormat('pl-PL', {
  style: 'currency',
  currency: 'PLN',
  maximumFractionDigits: 0,
});
const dayMonth = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long' });

export const formatPrice = (value) => price.format(value);
export const formatRating = (value) => value.toLocaleString('pl-PL', { minimumFractionDigits: 1 });
export const formatDay = (date) => dayMonth.format(date);

export function daysFromToday(days) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
}

// Both the first and the last day are paid. Rounding absorbs the hour that a
// daylight saving change adds or removes.
export const countDays = (from, to) => Math.round((to - from) / DAY) + 1;

export const formatDays = (count) => (count === 1 ? '1 dzień' : `${count} dni`);

/** "1 maja – 3 maja (3 dni)", or "1 maja – …" while the last day is not chosen. */
export function formatPeriod({ from, to }) {
  return to
    ? `${formatDay(from)} – ${formatDay(to)} (${formatDays(countDays(from, to))})`
    : `${formatDay(from)} – …`;
}

/** The price of the whole rental; 0 until both days are chosen. */
export const rentalPrice = (product, { from, to }, quantity) =>
  to ? countDays(from, to) * quantity * product.price : 0;

// Local calendar date as YYYY-MM-DD; toISOString() would shift it to UTC.
export function toIsoDate(date) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromIsoDate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}
