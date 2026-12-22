// pa11y-ci configuration: WCAG 2.2 AA with axe-core and HTML_CodeSniffer,
// against the four pages served locally, the open reservation pop-up and a cart
// with a product in it. CHROME_PATH lets CI reuse the
// browser preinstalled on the runner.
const base = process.env.PA11Y_BASE_URL ?? 'http://localhost:8080';

module.exports = {
  defaults: {
    standard: 'WCAG2AA',
    runners: ['axe', 'htmlcs'],
    timeout: 30000,
    // axe "incomplete" results (it could not compute the colors, e.g. text
    // over photos) are reported as warnings; confirmed violations stay errors.
    levelCapWhenNeedsReview: 'warning',
    chromeLaunchConfig: {
      ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
      // Less motion: otherwise the colours are measured while the pop-up is still
      // fading in, and the result depends on the speed of the machine.
      args: ['--no-sandbox', '--force-prefers-reduced-motion'],
    },
  },
  urls: [
    ...['index', 'search', 'product-page', 'cart'].map((page) => `${base}/${page}.html`),
    {
      url: `${base}/search.html?sport=Tenis`,
      actions: [
        'click element [data-reserve]',
        'click element .popup .form-submit',
        'wait for element .popup .calendar to be visible',
      ],
    },
    {
      url: `${base}/product-page.html?id=narty`,
      actions: [
        'click element .calendar__nav[data-step="1"]',
        'click element .calendar__day:nth-child(10)',
        'click element .calendar__day:nth-child(12)',
        'click element .order .form-submit',
        `wait for url to be ${base}/cart.html`,
        'wait for element .shop__item to be visible',
      ],
    },
  ],
};
