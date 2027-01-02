# CineScroll project guidance

- Use HTML5, CSS3 and browser-native JavaScript ES modules only.
- Do not add frameworks, APIs, API keys or unnecessary libraries.
- Keep business rules in separate modules under `js/`.
- Keep UI rendering in `js/app.js` and presentation in `styles.css`.
- Use `textContent` or DOM construction for dynamic text.
- Store browser-local state in `localStorage`.
- Keep English, Dutch and French labels synchronized.
- Run `npm test` after JavaScript or data changes.
- Do not commit or push unless the user explicitly asks.
- Preserve the existing Discover, Swipe, Watchlist and Review behavior.
