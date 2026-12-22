// The reservation pop-up of the search page: dates, size, quantity, total.
import { createCalendar } from './calendar.js';
import { showToast } from './common.js';
import { shops } from './data.js';
import { $, bindStepButtons } from './dom.js';
import {
  countDays,
  daysFromToday,
  formatDay,
  formatDays,
  formatPrice,
  formatRating,
  rentalPrice,
  toIsoDate,
} from './format.js';
import { imageUrl, shopUrl } from './product-card.js';
import { addToCart } from './storage.js';

/** Returns a function that opens the pop-up for a product. */
export function createBookingDialog() {
  const dialog = $('.popup');
  const size = $('#productSize');
  const quantity = $('#productQuantity');
  const dateButtons = dialog.querySelectorAll('.date-picker .input');
  let product;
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
    const total = rentalPrice(product, range, quantity.valueAsNumber || 0);
    $('#popupTotal').textContent = range.to
      ? `${formatPrice(total)} (${formatDays(countDays(range.from, range.to))})`
      : '—';
  }

  function open(next) {
    product = next;
    const shop = shops[product.shop];
    $('#popupImage').src = imageUrl(product.images[0]);
    $('#popupName').textContent = product.name;
    $('#popupPrice').textContent = formatPrice(product.price);
    $('#popupShop').textContent = shop.name;
    $('#popupMeter').value = shop.rating;
    $('#popupRating').textContent = `${formatRating(shop.rating)}/5`;
    $('#popupShopLink').href = shopUrl(product);
    size.replaceChildren(...product.sizes.map(({ name }) => new Option(name, name)));
    quantity.value = 1;
    showCalendar(false);
    calendar.reset(daysFromToday(product.availableIn));
    dialog.showModal();
  }

  dateButtons.forEach((button) =>
    button.addEventListener('click', () => showCalendar($('#calendar').hidden)),
  );
  bindStepButtons(quantity, updateTotal);
  $('#popupClose').addEventListener('click', () => dialog.close());
  closeOnBackdrop(dialog);

  $('#productForm').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!range.to) {
      $('#dateError').textContent = 'Wybierz datę rozpoczęcia i zakończenia.';
      showCalendar(true);
      return;
    }
    addToCart([
      {
        id: product.id,
        size: size.value,
        quantity: quantity.valueAsNumber,
        from: toIsoDate(range.from),
        to: toIsoDate(range.to),
      },
    ]);
    dialog.close();
    showToast(`Dodano do koszyka: ${product.name}`);
  });

  return open;
}

// A click on the backdrop also has the dialog as its target, so compare the place.
function closeOnBackdrop(dialog) {
  dialog.addEventListener('mousedown', (event) => {
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (event.target === dialog && !inside) dialog.close();
  });
}
