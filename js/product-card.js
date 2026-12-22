// Fills a <template id="product-card"> from the page with one product.
import { shops } from './data.js';
import { daysFromToday, formatDay, formatPrice } from './format.js';

export const productUrl = (product) => `product-page.html?id=${product.id}`;

export function createCard(product) {
  const shop = shops[product.shop];
  const card = document.querySelector('#product-card').content.cloneNode(true);
  const values = {
    name: product.name,
    city: shop.city,
    shop: shop.name,
    rating: shop.rating.toLocaleString('pl-PL', { minimumFractionDigits: 1 }),
    recommendations: `${product.recommendations} poleceń`,
    price: formatPrice(product.price),
    available: formatDay(daysFromToday(product.availableIn)),
    distance: `+${shop.distance} km`,
  };

  card.querySelectorAll('[data-text]').forEach((el) => {
    el.textContent = values[el.dataset.text];
  });
  card.querySelectorAll('[data-link="product"]').forEach((el) => {
    el.href = productUrl(product);
  });
  card.querySelectorAll('[data-link="shop"]').forEach((el) => {
    el.href = `search.html?shop=${product.shop}`;
  });
  const image = card.querySelector('img');
  image.src = `images/${product.images[0]}`;
  image.style.objectPosition = product.focus ?? '';
  return card;
}
