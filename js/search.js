// Search page. The address holds the whole search, so it can be shared and
// the Back button returns to the same list.
import { createBookingDialog } from './booking-dialog.js';
import { DEFAULT_SORT, findProducts, isSort, toSearchParams } from './catalogue.js';
import { $, showPage } from './dom.js';
import { initPanels } from './panels.js';
import { createCard } from './product-card.js';
import { isFavourite, toggleFavourite } from './storage.js';

const filters = $('#filters');
const searchForm = $('.form-search');
const { search, location: city } = searchForm.elements;
const openBooking = createBookingDialog();

function fillFormsFromAddress() {
  const params = new URLSearchParams(location.search);
  search.value = params.get('search') ?? '';
  city.value = params.get('location') ?? '';
  // An unknown city leaves the select without a choice.
  if (city.selectedIndex < 0) city.value = '';
  filters.querySelectorAll('[name="sport"], [name="shop"]').forEach((input) => {
    input.checked = params.getAll(input.name).includes(input.value);
  });
  const sort = isSort(params.get('sort')) ? params.get('sort') : DEFAULT_SORT;
  $(`[name="sort"][value="${sort}"]`, filters).checked = true;
}

function readForms() {
  const chosen = new FormData(filters);
  return {
    search: search.value.trim(),
    city: city.value,
    sports: chosen.getAll('sport'),
    shops: chosen.getAll('shop'),
    sort: chosen.get('sort'),
  };
}

function createResult(product) {
  const card = createCard(product);
  const favourite = $('.title__btn', card);
  const reserve = $('[data-reserve]', card);
  favourite.setAttribute('aria-label', `Ulubione: ${product.name}`);
  favourite.setAttribute('aria-pressed', isFavourite(product.id));
  favourite.addEventListener('click', () =>
    favourite.setAttribute('aria-pressed', toggleFavourite(product.id)),
  );
  reserve.setAttribute('aria-label', `Zarezerwuj: ${product.name}`);
  reserve.addEventListener('click', () => openBooking(product));
  return card;
}

function render(criteria) {
  const found = findProducts(criteria);
  $('#resultsName').textContent =
    criteria.search || criteria.sports.join(', ') || 'Wszystkie produkty';
  $('#resultsLocation').textContent = criteria.city || 'Wszystkie miasta';
  $('#resultsCount').textContent = found.length;
  $('#noResults').hidden = found.length > 0;
  $('#products').replaceChildren(...found.map(createResult));
}

function update() {
  const criteria = readForms();
  const params = toSearchParams(criteria);
  history.replaceState(null, '', params.size ? `?${params}` : location.pathname);
  render(criteria);
}

for (const form of [searchForm, filters]) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    update();
  });
}
city.addEventListener('change', update);
filters.addEventListener('change', update);
initPanels([searchForm, filters]);

fillFormsFromAddress();
render(readForms());
showPage();
