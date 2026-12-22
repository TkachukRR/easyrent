import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findProducts, findSimilar, isSort, toSearchParams } from '../js/catalogue.js';
import { findProduct, products } from '../js/data.js';

const all = { search: '', city: '', sports: [], shops: [], sort: 'rating' };
const ids = (criteria) => findProducts({ ...all, ...criteria }).map(({ id }) => id);

test('without criteria every product is found', () => {
  assert.equal(ids({}).length, products.length);
});

test('every word must be in the name or the sport, in any case', () => {
  assert.deepEqual(ids({ search: 'ROWER miej' }), ['rower-miejski']);
  assert.deepEqual(ids({ search: 'siłownia' }), ['hantle']);
  assert.deepEqual(ids({ search: 'rower narty' }), []);
});

test('city, sport and shop filters work together', () => {
  assert.deepEqual(ids({ city: 'Kraków' }), ['zestaw-jezdziecki']);
  assert.deepEqual(ids({ city: 'Kraków', sports: ['Tenis'] }), []);
  assert.deepEqual(ids({ sports: ['Tenis', 'Siłownia'], shops: ['caspi'], sort: 'price-asc' }), [
    'tenis-stolowy',
    'rakieta-tenisowa',
    'hantle',
  ]);
});

test('sorting does not change the catalogue itself', () => {
  const before = products.map(({ id }) => id);
  ids({ sort: 'price-desc' });
  assert.deepEqual(
    products.map(({ id }) => id),
    before,
  );
});

test('only known sortings are accepted', () => {
  assert.equal(isSort('distance'), true);
  assert.equal(isSort('toString'), false);
  assert.equal(isSort(null), false);
});

test('the address keeps the search and leaves the defaults out', () => {
  assert.equal(toSearchParams(all).toString(), '');
  const criteria = { ...all, search: 'rower', sports: ['Tenis', 'Kolarstwo'], sort: 'distance' };
  assert.equal(
    toSearchParams(criteria).toString(),
    'search=rower&sport=Tenis&sport=Kolarstwo&sort=distance',
  );
});

test('similar products start with the same sport and skip the product itself', () => {
  const similar = findSimilar(findProduct('narty'), 3);
  assert.equal(similar[0].id, 'snowboard');
  assert.equal(similar.length, 3);
  assert.ok(similar.every(({ id }) => id !== 'narty'));
});
