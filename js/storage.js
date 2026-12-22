// Cart and favourites live in localStorage. A blocked or damaged storage must
// not break the page, so reads fall back to an empty list.
import { findProduct } from './data.js';

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full storage: the page works, only nothing is kept.
  }
}

const CART = 'easyrent.cart';
const FAVOURITES = 'easyrent.favourites';

// Cart line: { id, size, quantity, from, to }, dates as YYYY-MM-DD.
export const getCart = () => read(CART).filter((line) => findProduct(line.id));

export function setCart(lines) {
  write(CART, lines);
  updateCartCounter();
}

// The same product, size and dates are one line with a bigger quantity.
const isSameLine = (a, b) => ['id', 'size', 'from', 'to'].every((key) => a[key] === b[key]);

export function addToCart(added) {
  const lines = getCart();
  for (const line of added) {
    const same = lines.find((other) => isSameLine(other, line));
    if (same) same.quantity += line.quantity;
    else lines.push(line);
  }
  setCart(lines);
}

export const removeFromCart = (line) =>
  setCart(getCart().filter((other) => !isSameLine(other, line)));

export function updateCartCounter() {
  const count = getCart().reduce((sum, line) => sum + line.quantity, 0);
  const counter = document.querySelector('.cart__counter');
  counter.textContent = count;
  counter.hidden = count === 0;
  counter.closest('.cart').setAttribute('aria-label', count ? `Koszyk ${count}` : 'Koszyk');
}

export const isFavourite = (id) => read(FAVOURITES).includes(id);

export function toggleFavourite(id) {
  const ids = read(FAVOURITES);
  const on = !ids.includes(id);
  write(FAVOURITES, on ? [...ids, id] : ids.filter((other) => other !== id));
  return on;
}
