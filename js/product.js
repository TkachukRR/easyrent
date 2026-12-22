// Product page: the content comes from the catalogue by the id in the address.
import { findSimilar } from './catalogue.js';
import { findProduct, products, shops } from './data.js';
import { $, fillText, showPage } from './dom.js';
import { formatPrice, formatRating } from './format.js';
import { initOrderForm } from './order-form.js';
import { createCard, imageUrl, shopUrl } from './product-card.js';
import { loadShopMap } from './shop-map.js';

const SIMILAR_PRODUCTS = 5;

const product = findProduct(new URLSearchParams(location.search).get('id')) ?? products[0];
const shop = shops[product.shop];

function showDetails() {
  document.title = `${product.name} – EasyRent`;
  $('#productName').textContent = product.name;
  $('#shopMeter').value = shop.rating;
  $('#shopLink').href = shopUrl(product);
  fillText($('main'), {
    title: product.title,
    text: product.text,
    accent: product.accent,
    price: formatPrice(product.price),
    recommendations: `${product.recommendations} poleceń tego produktu`,
    shop: shop.name,
    address: `${shop.address}, ${shop.city}`,
    distance: `+${shop.distance} km`,
    rating: `${formatRating(shop.rating)}/5`,
  });
}

function showGallery() {
  const gallery = $('#gallery');
  gallery.classList.toggle('gallery__side--single', product.images.length === 1);
  gallery.replaceChildren(...product.images.map(createGalleryImage));
  $('img', gallery).alt = product.name;
}

function createGalleryImage(image, index) {
  const item = document.createElement('li');
  item.className = 'image';
  item.innerHTML = `
    <label class="image__container">
      <input type="radio" name="gallery" class="image__radio" ${index ? '' : 'checked'}
        aria-label="Zdjęcie ${index + 1}" />
      <img class="img" src="${imageUrl(image)}" alt="" width="99" height="88" />
    </label>`;
  return item;
}

function showSizes() {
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
    $('span', cell).textContent = hint;
    $('.size', cell).textContent = value;
    $('#sizeHints').append(cell);
  }
}

showDetails();
showGallery();
showSizes();
$('#moreProducts').replaceChildren(...findSimilar(product, SIMILAR_PRODUCTS).map(createCard));
initOrderForm(product);
showPage();
loadShopMap(shop);
