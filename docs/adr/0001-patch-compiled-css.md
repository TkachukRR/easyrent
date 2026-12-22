# ADR 0001: Patch the compiled CSS instead of recompiling

- Status: superseded by [ADR 0003](0003-compile-css-with-a-pinned-sass.md)
- Date: 2026-12-10

## Context

The pages load the compiled, minified CSS from `css/` (`home.min.css`, `search.min.css`, `product-page.min.css`, `cart.min.css`). The repository has no build step; the CSS was compiled with an editor extension and committed.

To fix contrast and the broken star icon, the SCSS in `sass/` had to change. Recompiling `sass/pages/*.scss` with the current Dart Sass (1.x) did not reproduce the committed CSS:

| Page | Lines that differ |
|---|---|
| home | 15 |
| search | 63 |
| product-page | 13 |
| cart | 5 |

Most differences are rule order, which can change the cascade; on the search page some selectors differ too. Regenerating would have mixed unrelated changes into an accessibility fix.

## Decision

Each change is made twice: in `sass/` (the source) and in the matching `css/*.css` and `css/*.min.css`. Colours are swapped as hex values of the same length, so the source maps stay valid; two small insertions (a colour on the distance badge, a `.visually-hidden` rule) are not mapped.

## Consequences

- The pages look exactly as before apart from the intended colours; pixel diffs of all four pages showed changes only where colours changed.
- `sass/` and `css/` still drift apart. Before anyone recompiles, the differences above need a separate review.
