# EasyRent

![Preview](docs/preview.png)

Responsive HTML/SCSS markup for EasyRent, a web service for quick and easy sports-equipment rental. The pages were built as ready-made markup for integration into the Blazor framework.

**Live demo:** https://easyrent-service.netlify.app

## Pages

| Page | Live | Contents |
|---|---|---|
| `index.html` | [Home](https://easyrent-service.netlify.app/) | Hero, popular sports, how it works, frequently searched, information |
| `search.html` | [Search](https://easyrent-service.netlify.app/search.html) | Search form, filters by sport and shop, sorting, results, reservation pop-up with a calendar |
| `product-page.html` | [Product](https://easyrent-service.netlify.app/product-page.html) | Gallery, shop with a map, sizes, description, order form with a calendar, opinions, more products |
| `cart.html` | [Cart](https://easyrent-service.netlify.app/cart.html) | Products by shop, order summary, empty and finished states |

## Features

- **Adaptive layout** from 320 px, with mobile (480px), tablet (768px) and desktop (1024px) breakpoints.
- **Component-based SCSS.** One partial per UI block (`sass/components/`), one entry file per page (`sass/pages/`), and shared values and helpers (`sass/utils/`). The colours come from one palette (`_variables.scss`); each partial names what it uses with `@use`.
- **Clickable demo path:** home → search → product or pop-up → cart. The search, filters and sorting live in the page address, so a link opens the same list.
- **Plain JavaScript modules** (`js/`, no framework, no bundler) fill `<template>` elements from a small fictional catalogue (`js/data.js`). The cart and favourites are kept in `localStorage`; nothing is sent anywhere.
- **Date range calendar** (`js/calendar.js`) with unavailable days, used in the pop-up and on the product page. A Leaflet map shows the shop.
- **Small CSS animations** (`sass/components/_motion.scss`): hover, appearing cards and pop-up. They are off when the system asks for less motion.
- **WebP images** and an SVG icon sprite (`images/icons.svg`).
- **Compiled CSS** in regular and minified form, with source maps (`css/`); the pages load the minified files.
- **Accessible:** WCAG 2.2 AA contrast, Polish `lang`, headings in order, names for icon-only buttons and links, labelled form controls. Lighthouse accessibility and SEO are 1.00 on all four pages, and pa11y finds no errors.

## Problems and solutions

The markup was written in 2024. In December 2026 it was audited with Lighthouse and pa11y (WCAG 2.2 AA), and these problems were fixed:

| Problem | Solution |
|---|---|
| Lighthouse accessibility 0.78–0.91: light text on the accent buttons (3.44:1), grey footer links (4.11:1), pale hero statistics (2.17:1), a grey pop-up button (1.94:1) and more. | Every failing colour was moved along its own hue only as far as 4.5:1 ([ADR 0002](docs/adr/0002-minimal-contrast-fixes.md)). Accessibility 1.00 on all pages. |
| The pages were marked `lang="en"` although the text is Polish; no meta descriptions; every page requested a missing `favicon.ico`. | `lang="pl"`, a description per page, an SVG favicon. SEO 0.90–0.91 → 1.00. |
| Headings jumped from h1 to h3 and h4; icon-only links and buttons (cart, close, edit, delete) had no name; the location select and the pop-up fieldsets had no label. | Headings in order with the same visual size (checked with pixel diffs), `aria-label`s and visually hidden legends. |
| The rating stars in the search pop-up never showed: the mask pointed at `css/images/star.svg`, which does not exist. | The path is `../images/star.svg`. |
| Recompiling `sass/` with the current Dart Sass does not reproduce the committed `css/` (rule order and some selectors differ). | The differences were reviewed and turned out harmless. `scripts/build-css.sh` now compiles with a pinned Sass version, and CI fails when `css/` does not match `sass/` ([ADR 0003](docs/adr/0003-compile-css-with-a-pinned-sass.md)). |
| Most links led nowhere, the pop-up opened by itself over the results, the calendar on the product page was a placeholder and the one in the pop-up showed the weekday number instead of the date. | A working path from the home page to the cart with one calendar component. Pages outside the demo (log in, terms) say so in a short message. |
| On phones a decorative gradient covered half of the product page and blocked the taps on the order form. | It covers only the product list it belongs to and lets clicks through. |
| On phones the home page title and texts lay over the photos, the search page was wider than the screen, and the filter and search buttons could not be used from the keyboard. On laptops the order form was below the whole product page. | Text and photos are separate, the lists fit 320 px, the panels open with real buttons (Escape closes them), and the order form is next to the photos from 1200 px. |
| The forest photo was 2731 × 4096 px and 1.2 MB, shown at 544 px. | Resized to 1088 px, 0.2 MB. |
| No checks at all. | `quality.yml`: gitleaks, Lighthouse and pa11y on all pages, the open pop-up and a filled cart for every pull request. |

## Tech stack

- HTML5
- SCSS (compiled to CSS)
- Responsive / adaptive web design

## Getting started

The pages need no build. Serve the folder with any static server, for example `npx serve .` or `python3 -m http.server 8080` (asset paths start with `/`, so opening `index.html` directly from disk loads no styles). To change the styles, edit `sass/` and run `scripts/build-css.sh` (needs Node.js; it runs a pinned Sass through `npx`).

`npm ci` installs the development tools, ESLint and Prettier: `npm run lint`, `npm run format`. `npm test` runs the unit tests with Node's own test runner.

## Deployment

Netlify publishes the repository root (`netlify.toml`) after every push to `main` and makes a preview for every pull request.

## Quality checks

`.github/workflows/quality.yml` runs on every pull request and push to `main`:

- gitleaks secret scan;
- ESLint and Prettier;
- unit tests of the search, the prices and dates, and the cart;
- the compiled `css/` matches `sass/`;
- Lighthouse CI, 3 runs per page (`.lighthouserc.json`): accessibility at least 0.95, best practices and SEO at least 0.9;
- pa11y-ci, WCAG 2.2 AA with axe and HTML_CodeSniffer (`.pa11yci.cjs`).

Run them locally with `npx @lhci/cli@0.16.1 autorun` and, with the folder served on port 8080, `npx pa11y-ci@5.0.0 --config .pa11yci.cjs`.

## Project structure

```
├── index.html, search.html, product-page.html, cart.html
├── js/               # one entry per page (search, product, cart) and their parts:
│                     # catalogue search, calendar, pop-up, order form, map, storage
├── test/             # unit tests, Node's own test runner
├── sass/
│   ├── components/   # UI blocks (header, navigation, product card, popup, …)
│   ├── pages/        # entry file per page
│   └── utils/        # variables, breakpoints, scrollbar, helpers
├── css/              # compiled CSS (+ .min.css and source maps)
├── scripts/          # build-css.sh
└── images/           # WebP images and SVG sprite
```

## Architecture decisions

- [0001 Patch the compiled CSS instead of recompiling](docs/adr/0001-patch-compiled-css.md) (superseded by 0003)
- [0002 Minimal contrast fixes along the same hue](docs/adr/0002-minimal-contrast-fixes.md)
- [0003 Compile the CSS with a pinned Sass version](docs/adr/0003-compile-css-with-a-pinned-sass.md)

## License

[MIT](LICENSE)
