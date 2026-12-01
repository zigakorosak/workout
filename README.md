# Workout Timer

A one-button workout timer. **Start workout** starts timing exercise; each
tap after that saves the time and switches between exercise and rest.
**Done** saves the last time; then **Download CSV** saves them all
(`#, phase, start, seconds, duration` plus a total row) and
**New workout** starts over.

Vanilla JS + [Vite](https://vite.dev/), fully static. Keeps the screen
awake while a workout runs (where the browser supports it).

Installable as an app (Add to Home Screen / Install app): opens full
screen without the browser bar. `public/manifest.webmanifest` and the icons
in `public/`; `icon-maskable.svg` is the source of the maskable and Apple
icons, the others are rendered from `public/favicon.svg`.

Works offline: `public/sw.js` caches the page and its assets. The page is
fetched network-first (3 s timeout), so an online launch — installed or not
— always gets the latest deploy. Bump `CACHE` in `sw.js` only when the
icons, favicon or manifest change.

```sh
npm install
npm run dev      # local dev server
npm run build    # → dist/, deployed to /workout/
```
