// Cart page: one card per shop and the order summary.
import { findProduct, shops } from './data.js';
import { $, fromTemplate, showPage } from './dom.js';
import { formatPeriod, formatPrice, fromIsoDate, rentalPrice } from './format.js';
import { imageUrl, productUrl } from './product-card.js';
import { getCart, removeFromCart, setCart } from './storage.js';

function describe(line) {
  const product = findProduct(line.id);
  const range = { from: fromIsoDate(line.from), to: fromIsoDate(line.to) };
  return {
    line,
    product,
    total: rentalPrice(product, range, line.quantity),
    period: formatPeriod(range),
  };
}

const sum = (items) => items.reduce((total, item) => total + item.total, 0);

function createLine({ line, product, total, period }) {
  const node = fromTemplate('#cart-line', {
    name: product.name,
    period,
    quantity: `${line.size} × ${line.quantity}`,
    price: formatPrice(total),
  });
  $('img', node).src = imageUrl(product.images[0]);
  $('.info__title a', node).href = productUrl(product);
  const remove = $('[data-remove]', node);
  remove.setAttribute('aria-label', `Usuń: ${product.name}, ${line.size}`);
  remove.addEventListener('click', () => {
    removeFromCart(line);
    render();
    $('#cartTitle').focus();
  });
  return node;
}

function createSummaryLine({ product, line }) {
  const item = document.createElement('li');
  item.className = 'product__item';
  item.innerHTML = '<div class="product"><span></span><span class="product__detail"></span></div>';
  $('span', item).textContent = product.name;
  $('.product__detail', item).textContent = `× ${line.quantity}`;
  return item;
}

function render() {
  const items = getCart().map(describe);
  const groups = Object.groupBy(items, ({ product }) => product.shop);

  $('#cartContent').hidden = items.length === 0;
  $('#cartEmpty').hidden = items.length > 0;
  $('#cartShops').replaceChildren();
  $('#summaryShops').replaceChildren();
  $('#cartTotal').textContent = formatPrice(sum(items));

  for (const [id, group] of Object.entries(groups)) {
    const shop = shops[id];
    const values = {
      shop: shop.name,
      count: `(${group.length})`,
      address: `${shop.address}, ${shop.city}`,
      total: formatPrice(sum(group)),
    };
    const card = fromTemplate('#cart-shop', values);
    $('.product__list', card).append(...group.map(createLine));
    $('#cartShops').append(card);

    const summary = fromTemplate('#summary-shop', values);
    $('.product__list', summary).append(...group.map(createSummaryLine));
    $('#summaryShops').append(summary);
  }
}

$('#reserve').addEventListener('click', () => {
  setCart([]);
  render();
  $('#cartTitle').textContent = 'Dziękujemy!';
  $('#emptyText').textContent =
    'Rezerwacja gotowa. To demo, więc żadne zamówienie nie zostało wysłane.';
  $('#cartTitle').focus();
  window.scrollTo(0, 0);
});

render();
showPage();
