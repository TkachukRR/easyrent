import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { addToCart, getCart, isFavourite, removeFromCart, toggleFavourite } from '../js/storage.js';

const line = { id: 'narty', size: '170', quantity: 1, from: '2026-05-01', to: '2026-05-03' };
const counter = { closest: () => ({ setAttribute() {} }) };
let stored;

beforeEach(() => {
  stored = new Map();
  globalThis.localStorage = {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
  };
  globalThis.document = { querySelector: () => counter };
});

test('the same product, size and dates become one line', () => {
  addToCart([line]);
  addToCart([{ ...line, quantity: 2 }]);
  addToCart([{ ...line, size: '180' }]);
  assert.deepEqual(
    getCart().map(({ size, quantity }) => [size, quantity]),
    [
      ['170', 3],
      ['180', 1],
    ],
  );
  assert.equal(counter.textContent, 4);
});

test('removing a line keeps the others', () => {
  addToCart([line, { ...line, size: '180' }]);
  removeFromCart(line);
  assert.deepEqual(
    getCart().map(({ size }) => size),
    ['180'],
  );
});

test('damaged data and unknown products are ignored', () => {
  stored.set('easyrent.cart', '{broken');
  assert.deepEqual(getCart(), []);
  stored.set('easyrent.cart', JSON.stringify([{ ...line, id: 'gone' }]));
  assert.deepEqual(getCart(), []);
});

test('a blocked storage does not break the page', () => {
  globalThis.localStorage.setItem = () => {
    throw new Error('blocked');
  };
  assert.doesNotThrow(() => addToCart([line]));
});

test('favourites switch on and off', () => {
  assert.equal(toggleFavourite('narty'), true);
  assert.equal(isFavourite('narty'), true);
  assert.equal(toggleFavourite('narty'), false);
  assert.equal(isFavourite('narty'), false);
});
