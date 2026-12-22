// Fills a <template id="product-card"> from the page with one product.
import { shops } from './data.js';
import { $, fromTemplate } from './dom.js';
import { daysFromToday, formatDay, formatPrice, formatRating } from './format.js';

export const productUrl = (product) => `product-page.html?id=${product.id}`;
export const shopUrl = (product) => `search.html?shop=${product.shop}`;
export const imageUrl = (image) => `images/${image}`;

export function createCard(product) {
  const shop = shops[product.shop];
  const card = fromTemplate('#product-card', {
    name: product.name,
    city: shop.city,
    shop: shop.name,
    rating: formatRating(shop.rating),
    recommendations: `${product.recommendations} poleceń`,
    price: formatPrice(product.price),
    available: formatDay(daysFromToday(product.availableIn)),
    distance: `+${shop.distance} km`,
  });

  card.querySelectorAll('[data-link="product"]').forEach((el) => {
    el.href = productUrl(product);
  });
  card.querySelectorAll('[data-link="shop"]').forEach((el) => {
    el.href = shopUrl(product);
  });
  const image = $('img', card);
  image.src = imageUrl(product.images[0]);
  image.style.objectPosition = product.focus ?? '';
  return card;
}
