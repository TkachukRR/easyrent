// The order form of the product page: a quantity per size, dates, total.
import { createCalendar } from './calendar.js';
import { $, bindStepButtons, fromTemplate } from './dom.js';
import { daysFromToday, formatPeriod, formatPrice, rentalPrice, toIsoDate } from './format.js';
import { addToCart } from './storage.js';

export function initOrderForm(product) {
  let range = { from: null, to: null };
  const inputs = product.sizes.map(({ name }, index) => createSizeInput(name, index));

  function createSizeInput(name, index) {
    const field = fromTemplate('#size-field');
    const input = $('input', field);
    const label = $('label', field);
    input.id = `size-${index}`;
    input.value = index ? 0 : 1;
    label.htmlFor = input.id;
    label.textContent = product.sizes.length > 1 ? `Rozmiar ${name}` : name;
    field.querySelectorAll('[data-step]').forEach((button) => {
      const action = Number(button.dataset.step) > 0 ? 'Więcej' : 'Mniej';
      button.setAttribute('aria-label', `${action}: ${label.textContent}`);
    });
    bindStepButtons(input, updateTotals);
    $('#sizes').append(field);
    return { name, input };
  }

  function chosenSizes() {
    return inputs
      .map(({ name, input }) => ({ size: name, quantity: input.valueAsNumber || 0 }))
      .filter(({ quantity }) => quantity > 0);
  }

  function updateTotals() {
    const sizes = chosenSizes();
    const count = sizes.reduce((sum, { quantity }) => sum + quantity, 0);
    const total = rentalPrice(product, range, count);

    $('#period').textContent = range.from ? formatPeriod(range) : 'Wybierz w kalendarzu';
    $('#quantity').textContent =
      sizes.map(({ size, quantity }) => `${size} × ${quantity}`).join(', ') || '0';
    $('#total').textContent = total ? formatPrice(total) : '—';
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
}
