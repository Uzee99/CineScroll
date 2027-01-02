# CineScroll specification

## Application views

CineScroll provides:

- a Homepage with featured/all movie cards and search;
- a full-screen vertical Discover feed;
- a Tinder-style Swipe view;
- a Watchlist;
- movie information dialogs;
- review and rating dialogs;
- community demo reviews;
- fictional audience score badges;
- English, Dutch and French interface text.

## Similar movie recommendations

Each movie information panel shows up to five recommendations.

The score for another movie is:

- 3 points for each shared genre;
- 5 points for each shared plot theme;
- 2 points for each shared actor.

The selected movie is excluded. Zero-score movies are excluded. Results are
sorted by score descending, then title alphabetically.

Missing `genre`, `plotThemes` or `actors` fields are handled as empty lists.

## Reviews

Users can create, read, edit and delete one local review per movie.

- rating must be an integer from 1 through 5;
- review text is optional;
- review text may contain at most 500 characters;
- invalid ratings or text over 500 characters are rejected;
- reviews are stored in `localStorage`;
- deletion removes only the selected movie's review.

## Swipe mode

- saved movies are excluded from Swipe candidates;
- skipped movies remain excluded during the current session;
- an empty candidate list is supported;
- repeated swipe actions are blocked during the 220 ms animation.

## Duration

Runtime input must match an exact `"<whole number> min"` format.

- valid examples include `0 min` and `106 min`;
- negative, partial, non-numeric and unsafe values are rejected;
- invalid durations display “Information unavailable”.

## Audience scores

Demo Audience Score values are local fictional integers from 0 through 100.
Movies without a valid score display “Not rated”.

## Discover media

- valid local clips fill the Discover viewport using `object-fit: cover`;
- only the active movie clip plays;
- inactive clips are paused;
- clips are muted for autoplay and have an accessible play/pause control;
- clip attribution is displayed;
- movies without clips use a full-screen cinematic fallback;
- video loading errors remove the broken video and show the fallback.

## Persistence

Reviews, watchlist entries and language selection use browser `localStorage`.
Data is local to the current browser and origin and does not sync across users
or devices.

## Automated tests

The project uses Node.js's built-in test runner:

```bash
npm test
```

Tests cover recommendation scoring, review CRUD and validation, duration
parsing, swipe candidate filtering, audience score validation and i18n.
