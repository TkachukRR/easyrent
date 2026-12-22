import { products, shops } from './data.js';
import {
  countDays,
  daysFromToday,
  formatDay,
  formatDays,
  formatPrice,
  toIsoDate,
} from './format.js';
import { addToCart, isFavourite, toggleFavourite } from './storage.js';
import { createCalendar } from './calendar.js';
import { createCard } from './product-card.js';
import { showToast } from './common.js';

const $ = (selector) => document.querySelector(selector);

// ----- Results. The address holds the whole search, so it can be shared and
// the Back button returns to the same list.

const filters = $('#filters');
const searchForm = $('.form-search');
const list = $('#products');

const sorters = {
  rating: (a, b) => shops[b.shop].rating - shops[a.shop].rating,
  distance: (a, b) => shops[a.shop].distance - shops[b.shop].distance,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

function readAddress() {
  const params = new URLSearchParams(location.search);
  searchForm.elements.search.value = params.get('search') ?? '';
  searchForm.elements.location.value = params.get('location') ?? '';
  // An unknown city leaves the select without a choice.
  if (searchForm.elements.location.selectedIndex < 0) searchForm.elements.location.value = '';
  for (const name of ['sport', 'shop']) {
    filters.querySelectorAll(`[name="${name}"]`).forEach((input) => {
      input.checked = params.getAll(name).includes(input.value);
    });
  }
  const sort = params.get('sort') in sorters ? params.get('sort') : 'rating';
  filters.querySelector(`[name="sort"][value="${sort}"]`).checked = true;
}

function writeAddress() {
  const params = new URLSearchParams();
  const search = searchForm.elements.search.value.trim();
  if (search) params.set('search', search);
  if (searchForm.elements.location.value)
    params.set('location', searchForm.elements.location.value);
  for (const [name, value] of new FormData(filters)) {
    if (name !== 'sort' || value !== 'rating') params.append(name, value);
  }
  history.replaceState(null, '', params.size ? `?${params}` : location.pathname);
}

function render() {
  const search = searchForm.elements.search.value.trim();
  const city = searchForm.elements.location.value;
  const chosen = new FormData(filters);
  const sports = chosen.getAll('sport');
  const chosenShops = chosen.getAll('shop');
  const words = search.toLocaleLowerCase('pl').split(/\s+/);

  const found = products
    .filter((product) => {
      const text = `${product.name} ${product.sport}`.toLocaleLowerCase('pl');
      return (
        words.every((word) => text.includes(word)) &&
        (!city || shops[product.shop].city === city) &&
        (!sports.length || sports.includes(product.sport)) &&
        (!chosenShops.length || chosenShops.includes(product.shop))
      );
    })
    .sort(sorters[chosen.get('sort')]);

  $('#resultsName').textContent = search || sports.join(', ') || 'Wszystkie produkty';
  $('#resultsLocation').textContent = city || 'Wszystkie miasta';
  $('#resultsCount').textContent = found.length;
  $('#noResults').hidden = found.length > 0;

  list.replaceChildren(
    ...found.map((product) => {
      const card = createCard(product);
      const favourite = card.querySelector('.title__btn');
      const reserve = card.querySelector('[data-reserve]');
      favourite.setAttribute('aria-label', `Ulubione: ${product.name}`);
      favourite.setAttribute('aria-pressed', isFavourite(product.id));
      favourite.addEventListener('click', () =>
        favourite.setAttribute('aria-pressed', toggleFavourite(product.id)),
      );
      reserve.setAttribute('aria-label', `Zarezerwuj: ${product.name}`);
      reserve.addEventListener('click', () => openPopup(product));
      return card;
    }),
  );
}

function update() {
  writeAddress();
  render();
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  update();
});
searchForm.elements.location.addEventListener('change', update);
filters.addEventListener('change', update);
filters.addEventListener('submit', (event) => {
  event.preventDefault();
  update();
});

readAddress();
render();
delete document.querySelector('main').dataset.loading;

// ----- Panels on phones: filters and the search form

const panelButtons = document.querySelectorAll('.panel-btn');

function togglePanel(button, open) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  panel.classList.toggle('is-open', open);
  button.setAttribute('aria-expanded', open);
  if (open) panel.querySelector('button, input')?.focus();
}

function closePanels() {
  const opened = document.querySelector('.panel-btn[aria-expanded="true"]');
  if (!opened) return;
  togglePanel(opened, false);
  opened.focus();
}

panelButtons.forEach((button) =>
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'false';
    panelButtons.forEach((other) => togglePanel(other, other === button && open));
  }),
);
$('.panel-close').addEventListener('click', closePanels);
filters.addEventListener('submit', closePanels);
searchForm.addEventListener('submit', closePanels);
document.addEventListener('keydown', (event) => event.key === 'Escape' && closePanels());

// ----- Reservation pop-up

const popup = $('.popup');
const popupForm = $('#productForm');
const size = $('#productSize');
const quantity = $('#productQuantity');
const dateButtons = document.querySelectorAll('.date-picker .input');
let current;
let range = { from: null, to: null };

const calendar = createCalendar($('#calendar'), (next) => {
  range = next;
  $('#rentStart').textContent = range.from ? formatDay(range.from) : 'Wybierz termin';
  $('#rentEnd').textContent = range.to ? formatDay(range.to) : 'Wybierz termin';
  $('#dateError').textContent = '';
  if (range.to) {
    showCalendar(false);
    dateButtons[1].focus();
  }
  updateTotal();
});

function showCalendar(open) {
  $('#calendar').hidden = !open;
  dateButtons.forEach((button) => button.setAttribute('aria-expanded', open));
}

function updateTotal() {
  if (!current) return;
  const days = range.to ? countDays(range.from, range.to) : 0;
  const total = days * current.price * (quantity.valueAsNumber || 0);
  $('#popupTotal').textContent = days ? `${formatPrice(total)} (${formatDays(days)})` : '—';
}

function openPopup(product) {
  const shop = shops[product.shop];
  current = product;
  $('#popupImage').src = `images/${product.images[0]}`;
  $('#popupName').textContent = product.name;
  $('#popupPrice').textContent = formatPrice(product.price);
  $('#popupShop').textContent = shop.name;
  $('#popupMeter').value = shop.rating;
  $('#popupRating').textContent = `${shop.rating.toLocaleString('pl-PL')}/5`;
  $('#popupShopLink').href = `search.html?shop=${product.shop}`;
  size.replaceChildren(...product.sizes.map(({ name }) => new Option(name, name)));
  quantity.value = 1;
  showCalendar(false);
  calendar.reset(daysFromToday(product.availableIn));
  popup.showModal();
}

dateButtons.forEach((button) =>
  button.addEventListener('click', () => showCalendar($('#calendar').hidden)),
);
popup.querySelectorAll('.value__control').forEach((button) =>
  button.addEventListener('click', () => {
    if (Number(button.dataset.step) > 0) quantity.stepUp();
    else quantity.stepDown();
    updateTotal();
  }),
);
quantity.addEventListener('input', updateTotal);
$('#popupClose').addEventListener('click', () => popup.close());
// A click on the backdrop also has the dialog as its target, so compare the place.
popup.addEventListener('mousedown', (event) => {
  const box = popup.getBoundingClientRect();
  const inside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom;
  if (event.target === popup && !inside) popup.close();
});

popupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!range.to) {
    $('#dateError').textContent = 'Wybierz datę rozpoczęcia i zakończenia.';
    showCalendar(true);
    return;
  }
  addToCart([
    {
      id: current.id,
      size: size.value,
      quantity: quantity.valueAsNumber,
      from: toIsoDate(range.from),
      to: toIsoDate(range.to),
    },
  ]);
  popup.close();
  showToast(`Dodano do koszyka: ${current.name}`);
});
