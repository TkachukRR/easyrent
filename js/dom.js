// Small helpers for the page scripts.
export const $ = (selector, root = document) => root.querySelector(selector);

/** Writes `values.name` into every [data-text="name"] element under `root`. */
export function fillText(root, values) {
  root.querySelectorAll('[data-text]').forEach((el) => {
    el.textContent = values[el.dataset.text];
  });
}

/** A copy of a <template> with its texts filled in. */
export function fromTemplate(selector, values = {}) {
  const node = $(selector).content.cloneNode(true);
  fillText(node, values);
  return node;
}

/** The page hides its content until the scripts have filled it. */
export function showPage() {
  delete $('main').dataset.loading;
}

/** Makes the "less" and "more" buttons around a number input work. */
export function bindStepButtons(input, onChange) {
  input.parentElement.querySelectorAll('[data-step]').forEach((button) =>
    button.addEventListener('click', () => {
      if (Number(button.dataset.step) > 0) input.stepUp();
      else input.stepDown();
      onChange();
    }),
  );
  input.addEventListener('input', onChange);
}
