# ADR 0003: Compile the CSS with a pinned Sass version

- Status: accepted
- Date: 2026-12-22
- Supersedes: [ADR 0001](0001-patch-compiled-css.md)

## Context

ADR 0001 kept `css/` as it was and patched it by hand, because the current Dart Sass did not reproduce it. Every style change had to be written three times (`sass/`, `css/*.css`, `css/*.min.css`), which does not scale to larger layout changes.

The differences were reviewed. They come from one change in Dart Sass: declarations written after a nested rule now stay after it instead of being moved up. No property on these pages changes its value because of that.

## Decision

`scripts/build-css.sh` compiles `sass/pages/*.scss` with a pinned Sass version through `npx`, without a `package.json`. The compiled files stay in the repository, so the pages still work without a build step. CI runs the script and fails when `css/` does not match `sass/`.

## Consequences

- Styles are edited in `sass/` only.
- Screenshots of all four pages at 390, 800 and 1366 px were compared before and after the regeneration: 11 of 12 are identical, and the home page at 1366 px differs by at most 3 of 255 colour levels at a few edges, the same as between two runs of the same code.
- Updating Sass means changing the version in the script and committing the regenerated files.
