import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  countDays,
  formatDays,
  formatPeriod,
  formatRating,
  fromIsoDate,
  rentalPrice,
  toIsoDate,
} from '../js/format.js';

const day = fromIsoDate;

test('both the first and the last day are paid', () => {
  assert.equal(countDays(day('2026-05-01'), day('2026-05-01')), 1);
  assert.equal(countDays(day('2026-05-01'), day('2026-05-03')), 3);
});

test('a daylight saving change does not add or remove a day', () => {
  // Europe/Warsaw, set by `npm test`: 23 hours on 29 March, 25 on 25 October.
  assert.equal(countDays(day('2026-03-28'), day('2026-03-30')), 3);
  assert.equal(countDays(day('2026-10-24'), day('2026-10-26')), 3);
});

test('the rental price is days × quantity × price, and 0 until both days are chosen', () => {
  const range = { from: day('2026-05-01'), to: day('2026-05-03') };
  assert.equal(rentalPrice({ price: 65 }, range, 2), 390);
  assert.equal(rentalPrice({ price: 65 }, { from: range.from, to: null }, 2), 0);
});

test('periods, days and ratings are written in Polish', () => {
  const from = day('2026-05-01');
  assert.equal(formatPeriod({ from, to: day('2026-05-03') }), '1 maja – 3 maja (3 dni)');
  assert.equal(formatPeriod({ from, to: null }), '1 maja – …');
  assert.equal(formatDays(1), '1 dzień');
  assert.equal(formatRating(4.8), '4,8');
});

test('a date survives the way to the cart and back', () => {
  assert.equal(toIsoDate(day('2026-01-09')), '2026-01-09');
});
