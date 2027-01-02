# CineScroll

CineScroll is a mobile-first movie discovery portfolio project built with
HTML5, CSS3 and Vanilla JavaScript ES modules. It combines a TikTok-inspired
full-screen Discover feed, a Tinder-style Swipe mode, a Watchlist and a local
review system.

Its standout feature is the full-screen, scroll-snapping Discover experience:
open or licensed clips fill the viewport, with movie information and controls
overlaid on top. Movies without a clip use a full-screen cinematic fallback.

## Live website

The public repository is:

https://github.com/Uzee99/CineScroll

The intended GitHub Pages URL is:

https://uzee99.github.io/CineScroll/

GitHub Pages is not currently configured or verified. The URL returned HTTP
404 during the final documentation audit, so deployment status requires manual
verification before this link is presented as live.

## Run locally

ES modules require an HTTP server. From the project directory:

```bash
cd '/Users/Uzee/Desktop/quizclub-website/movie project'
python3 -m http.server 8000
```

Open:

http://localhost:8000

Do not open `index.html` directly with a `file://` URL.

## Test

Run the complete test suite with one command:

```bash
npm test
```

The test command uses Node.js's built-in test runner.

## Project file responsibility map

- `index.html` - page structure, navigation, views and dialogs.
- `styles.css` - responsive layout, full-screen Discover design and component styles.
- `js/app.js` - application rendering, event handling and UI state.
- `js/movies.js` - local movie metadata, descriptions, reviews and asset references.
- `js/i18n.js` - English, Dutch and French translations.
- `js/review-store.js` - review create/read/update/delete and localStorage storage.
- `js/similar-movies.js` - weighted similar-movie scoring and sorting.
- `js/movie-duration.js` - strict runtime parsing.
- `js/swipe-session.js` - saved/skipped swipe candidate filtering.
- `js/audience-scores.js` - local fictional audience score data and validation.
- `tests/` - Node.js built-in tests for business rules and validation.
- `docs/specification.md` - functional and technical specification.
- `docs/decisions/` - architecture decision records.
- `media/clips/` - local short clips.
- `media/posters/` - local poster stills and original fictional artwork.

## Features

- Full-screen vertical Discover feed with scroll snapping
- Full-screen video or cinematic fallback for movies without clips
- Play/pause controls and active-video playback management
- Searchable Homepage using existing movie data
- Tinder-style Swipe mode
- Watchlist stored in localStorage
- Movie information dialog and similar-movie recommendations
- Create, edit and delete reviews
- Fictional community reviews
- Fictional Demo Audience Score
- English, Dutch and French interface support

## Sources and asset licenses

The 10 public-domain or openly licensed movie clips in `media/clips/` were
created from sources listed in `js/movies.js`. The source item, license name,
license URL and attribution are stored with each movie.

The Sintel trailer is used under Creative Commons Attribution 3.0:

- Source: https://studio.blender.org/projects/sintel/
- License: https://creativecommons.org/licenses/by/3.0/
- Attribution: Blender Foundation

The public-domain/open-clip items use the source URLs and license metadata
recorded in `js/movies.js`. Verify those item-level licenses again before
publishing or replacing assets.

The original fictional artwork for Past Lives, Arrival and Parasite is stored
in `media/posters/*.svg`. It was created for this project and is covered by
the repository's MIT license unless replaced by a separately licensed asset.

The repository does not use external APIs or API keys. No real movie posters
are downloaded or embedded for mainstream commercial titles.

## AI usage disclosure

GitHub Copilot was used as a development assistant for code, tests,
documentation and debugging. The student reviewed generated changes,
performed local validation and remains responsible for the final project.

## Verification status

At the final documentation audit:

- `npm test` was run successfully.
- The public GitHub repository exists.
- GitHub Pages was not configured and the expected Pages URL returned HTTP 404.
- The local asset-source table in `js/movies.js` should be manually checked
  against the original source pages before publication.
