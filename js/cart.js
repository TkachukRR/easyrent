import { findProduct, shops } from './data.js';
import { countDays, formatDay, formatDays, formatPrice, fromIsoDate } from './format.js';
import { getCart, setCart } from './storage.js';
import { productUrl } from './product-card.js';

const $ = (selector) => document.querySelector(selector);

function fill(template, values) {
  const node = $(template).content.cloneNode(true);
  node.querySelectorAll('[data-text]').forEach((el) => {
    el.textContent = values[el.dataset.text];
  });
  return node;
}

function describe(line) {
  const product = findProduct(line.id);
  const from = fromIsoDate(line.from);
  const to = fromIsoDate(line.to);
  const days = countDays(from, to);
  return {
    line,
    product,
    total: days * line.quantity * product.price,
    period: `${formatDay(from)} – ${formatDay(to)} (${formatDays(days)})`,
  };
}

const sum = (items) => items.reduce((total, item) => total + item.total, 0);

function createLine({ line, product, total, period }) {
  const node = fill('#cart-line', {
    name: product.name,
    period,
    quantity: `${line.size} × ${line.quantity}`,
    price: formatPrice(total),
  });
  node.querySelector('img').src = `images/${product.images[0]}`;
  node.querySelector('.info__title a').href = productUrl(product);
  const remove = node.querySelector('[data-remove]');
  remove.setAttribute('aria-label', `Usuń: ${product.name}, ${line.size}`);
  remove.addEventListener('click', () => {
    setCart(getCart().filter((other) => JSON.stringify(other) !== JSON.stringify(line)));
    render();
    $('#cartTitle').focus();
  });
  return node;
}

function createSummaryLine({ product, line }) {
  const item = document.createElement('li');
  item.className = 'product__item';
  item.innerHTML = '<div class="product"><span></span><span class="product__detail"></span></div>';
  item.querySelector('span').textContent = product.name;
  item.querySelector('.product__detail').textContent = `× ${line.quantity}`;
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
    const card = fill('#cart-shop', values);
    card.querySelector('.product__list').append(...group.map(createLine));
    $('#cartShops').append(card);

    const summary = fill('#summary-shop', values);
    summary.querySelector('.product__list').append(...group.map(createSummaryLine));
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
delete document.querySelector('main').dataset.loading;
