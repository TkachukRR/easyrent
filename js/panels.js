// Panels of the search page on phones: the filters and the search form.
import { $ } from './dom.js';

export function initPanels(forms) {
  const buttons = document.querySelectorAll('.panel-btn');

  function toggle(button, open) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', open);
    if (open) $('button, input', panel)?.focus();
  }

  function closeAll() {
    const opened = $('.panel-btn[aria-expanded="true"]');
    if (!opened) return;
    toggle(opened, false);
    opened.focus();
  }

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'false';
      buttons.forEach((other) => toggle(other, other === button && open));
    }),
  );
  $('.panel-close').addEventListener('click', closeAll);
  forms.forEach((form) => form.addEventListener('submit', closeAll));
  document.addEventListener('keydown', (event) => event.key === 'Escape' && closeAll());
}
