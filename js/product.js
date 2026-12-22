import { findProduct, products, shops } from './data.js';
import {
  countDays,
  daysFromToday,
  formatDay,
  formatDays,
  formatPrice,
  toIsoDate,
} from './format.js';
import { addToCart } from './storage.js';
import { createCalendar } from './calendar.js';
import { createCard } from './product-card.js';

const $ = (selector) => document.querySelector(selector);

const product = findProduct(new URLSearchParams(location.search).get('id')) ?? products[0];
const shop = shops[product.shop];

// ----- Content

const rating = `${shop.rating.toLocaleString('pl-PL')}/5`;
const values = {
  title: product.title,
  text: product.text,
  accent: product.accent,
  price: formatPrice(product.price),
  recommendations: `${product.recommendations} poleceń tego produktu`,
  shop: shop.name,
  address: `${shop.address}, ${shop.city}`,
  distance: `+${shop.distance} km`,
  rating,
};
document.querySelectorAll('main [data-text]').forEach((el) => {
  el.textContent = values[el.dataset.text];
});
$('#productName').textContent = product.name;
$('#shopMeter').value = shop.rating;
$('#shopLink').href = `search.html?shop=${product.shop}`;
document.title = `${product.name} – EasyRent`;

$('#gallery').classList.toggle('gallery__side--single', product.images.length === 1);
$('#gallery').replaceChildren(
  ...product.images.map((image, index) => {
    const item = document.createElement('li');
    item.className = 'image';
    item.innerHTML = `
      <label class="image__container">
        <input type="radio" name="gallery" class="image__radio" ${index ? '' : 'checked'}
          aria-label="Zdjęcie ${index + 1}" />
        <img class="img" src="images/${image}" alt="" width="99" height="88" />
      </label>`;
    return item;
  }),
);
$('#gallery img').alt = product.name;

for (const { name, hint, value } of product.sizes) {
  const head = document.createElement('th');
  head.className = 'tab';
  head.scope = 'col';
  head.innerHTML = '<div class="content"></div>';
  head.firstChild.textContent = name;
  $('#sizeNames').append(head);

  const cell = document.createElement('td');
  cell.className = 'tab';
  cell.innerHTML = '<div class="content"><span></span><div class="size"></div></div>';
  cell.querySelector('span').textContent = hint;
  cell.querySelector('.size').textContent = value;
  $('#sizeHints').append(cell);
}

// Same sport first, then the rest.
$('#moreProducts').replaceChildren(
  ...products
    .filter((other) => other !== product)
    .sort((a, b) => (b.sport === product.sport) - (a.sport === product.sport))
    .slice(0, 5)
    .map(createCard),
);

// ----- Order

let range = { from: null, to: null };

const sizeInputs = product.sizes.map(({ name }, index) => {
  const field = $('#size-field').content.cloneNode(true);
  const input = field.querySelector('input');
  const label = field.querySelector('label');
  input.id = `size-${index}`;
  input.value = index ? 0 : 1;
  input.addEventListener('input', updateTotals);
  label.htmlFor = input.id;
  label.textContent = product.sizes.length > 1 ? `Rozmiar ${name}` : name;
  field.querySelectorAll('.value__control').forEach((button) => {
    const more = Number(button.dataset.step) > 0;
    button.setAttribute('aria-label', `${more ? 'Więcej' : 'Mniej'}: ${label.textContent}`);
    button.addEventListener('click', () => {
      if (more) input.stepUp();
      else input.stepDown();
      updateTotals();
    });
  });
  $('#sizes').append(field);
  return { name, input };
});

function chosenSizes() {
  return sizeInputs
    .map(({ name, input }) => ({ size: name, quantity: input.valueAsNumber || 0 }))
    .filter(({ quantity }) => quantity > 0);
}

function updateTotals() {
  const sizes = chosenSizes();
  const count = sizes.reduce((sum, { quantity }) => sum + quantity, 0);
  const days = range.to ? countDays(range.from, range.to) : 0;

  $('#period').textContent = range.from
    ? `${formatDay(range.from)} – ${range.to ? `${formatDay(range.to)} (${formatDays(days)})` : '…'}`
    : 'Wybierz w kalendarzu';
  $('#quantity').textContent =
    sizes.map(({ size, quantity }) => `${size} × ${quantity}`).join(', ') || '0';
  $('#total').textContent = days && count ? formatPrice(days * count * product.price) : '—';
  $('#orderError').textContent = '';
}

createCalendar($('#calendar'), (next) => {
  range = next;
  updateTotals();
}).reset(daysFromToday(product.availableIn));

$('#orderForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const sizes = chosenSizes();
  if (!range.to || !sizes.length) {
    $('#orderError').textContent = range.to
      ? 'Wybierz przynajmniej jedną sztukę.'
      : 'Wybierz w kalendarzu pierwszy i ostatni dzień.';
    return;
  }
  const dates = { from: toIsoDate(range.from), to: toIsoDate(range.to) };
  addToCart(sizes.map((line) => ({ id: product.id, ...line, ...dates })));
  location.href = 'cart.html';
});

delete document.querySelector('main').dataset.loading;

// ----- Map. Leaflet comes from a CDN and loads after the content; when it
// fails, the address is still there.

function showMap() {
  const map = L.map('map').setView(shop.coords, 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // Leaflet renders the marker as role="button" without a name and points the
  // popup close link at a missing "#close" anchor; give both proper targets.
  map.on('popupopen', (event) => {
    event.popup
      .getElement()
      .querySelector('.leaflet-popup-close-button')
      ?.setAttribute('href', '#map');
  });

  const marker = L.marker(shop.coords, { alt: shop.name }).addTo(map);
  marker.getElement().setAttribute('aria-label', shop.name);
  marker.bindPopup(shop.name).openPopup();
}

const leaflet = document.createElement('script');
leaflet.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
leaflet.addEventListener('load', showMap);
leaflet.addEventListener('error', () => ($('.shop__map').hidden = true));
document.head.append(leaflet);
