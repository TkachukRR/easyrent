// The map with the shop. Leaflet comes from a CDN and loads after the content;
// when it fails, the address is still there.
import { $ } from './dom.js';

const LEAFLET_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

export function loadShopMap(shop) {
  const script = document.createElement('script');
  script.src = LEAFLET_URL;
  script.addEventListener('load', () => showMap(shop));
  script.addEventListener('error', () => ($('.shop__map').hidden = true));
  document.head.append(script);
}

function showMap(shop) {
  const map = L.map('map').setView(shop.coords, 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // Leaflet renders the marker as role="button" without a name and points the
  // popup close link at a missing "#close" anchor; give both proper targets.
  map.on('popupopen', (event) => {
    $('.leaflet-popup-close-button', event.popup.getElement())?.setAttribute('href', '#map');
  });

  const marker = L.marker(shop.coords, { alt: shop.name }).addTo(map);
  marker.getElement().setAttribute('aria-label', shop.name);
  marker.bindPopup(shop.name).openPopup();
}
