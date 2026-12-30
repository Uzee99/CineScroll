# CineScroll

CineScroll is a mobile-first movie discovery project built with HTML, CSS,
Vanilla JavaScript ES modules and localStorage.

This repository step implements the Discover milestone only:

- full-screen vertical movie feed;
- scroll snapping;
- English, Dutch and French interface translations;
- language preference saved in localStorage;
- local sample watchlist storage.

## Openly licensed clip

The Discover feed includes the 52-second **Sintel Trailer** by the Blender
Foundation, used under the [Creative Commons Attribution 3.0
license](https://creativecommons.org/licenses/by/3.0/). The local media file
is stored in `media/sintel-trailer-480p.mp4`; the project page is linked in
the clip attribution shown in the app.

## Run locally

ES modules require an HTTP server rather than opening `index.html` directly.
From this directory, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Test

```bash
npm test
```
