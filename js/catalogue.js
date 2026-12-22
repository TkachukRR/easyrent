// Searching the catalogue. No DOM here, so it can be tested in Node.
import { products, shops } from './data.js';

export const DEFAULT_SORT = 'rating';

const SORTERS = {
  rating: (a, b) => shops[b.shop].rating - shops[a.shop].rating,
  distance: (a, b) => shops[a.shop].distance - shops[b.shop].distance,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

export const isSort = (name) => Object.hasOwn(SORTERS, name);

/**
 * @param {object} criteria
 * @param {string} criteria.search every word must be in the name or the sport
 * @param {string} criteria.city empty for all cities
 * @param {string[]} criteria.sports empty for all sports
 * @param {string[]} criteria.shops shop ids, empty for all shops
 * @param {string} criteria.sort a key of SORTERS
 */
export function findProducts({ search, city, sports, shops: shopIds, sort }) {
  const words = search.toLocaleLowerCase('pl').split(/\s+/);

  return products
    .filter((product) => {
      const text = `${product.name} ${product.sport}`.toLocaleLowerCase('pl');
      return (
        words.every((word) => text.includes(word)) &&
        (!city || shops[product.shop].city === city) &&
        (!sports.length || sports.includes(product.sport)) &&
        (!shopIds.length || shopIds.includes(product.shop))
      );
    })
    .sort(SORTERS[sort]);
}

/** The address of a search; the default sorting is left out. */
export function toSearchParams({ search, city, sports, shops: shopIds, sort }) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (city) params.set('location', city);
  sports.forEach((sport) => params.append('sport', sport));
  shopIds.forEach((shop) => params.append('shop', shop));
  if (sort !== DEFAULT_SORT) params.set('sort', sort);
  return params;
}

/** Other products, the ones of the same sport first. */
export const findSimilar = (product, limit) =>
  products
    .filter((other) => other !== product)
    .sort((a, b) => (b.sport === product.sport) - (a.sport === product.sport))
    .slice(0, limit);
