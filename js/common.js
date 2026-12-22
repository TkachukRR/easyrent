// Shared by all pages: the cart counter and short messages.
import { updateCartCounter } from './storage.js';

const toast = document.querySelector('.toast');
let timer;

export function showToast(text) {
  toast.textContent = text;
  toast.classList.add('toast--visible');
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove('toast--visible'), 4000);
}

// Pages that this demo does not have (log in, terms, contact) say so instead
// of being links that lead nowhere.
document
  .querySelectorAll('[data-not-in-demo]')
  .forEach((button) =>
    button.addEventListener('click', () => showToast('Ta strona nie jest częścią demo.')),
  );

updateCartCounter();
// The browser can restore the page from its cache with an old counter.
window.addEventListener('pageshow', (event) => event.persisted && updateCartCounter());
