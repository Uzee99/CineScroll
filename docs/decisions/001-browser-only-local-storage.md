# 001 - Browser-only architecture and localStorage

## Decision

CineScroll runs entirely in the browser and uses `localStorage` for reviews,
watchlist entries and language preferences.

## Reason

This keeps the school project compatible with HTML, CSS, Vanilla JavaScript,
GitHub Pages and localStorage without requiring a backend or database.

## Consequences

Data remains in the current browser and origin. It does not sync between
devices or users and can be removed when browser/site data is cleared.
