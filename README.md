# Workout Timer

A one-button workout timer. **Start workout** starts timing exercise; each
tap after that saves the time and switches between exercise and rest.
**Done** saves the last time; then **Download CSV** saves them all
(`#, phase, start, seconds, duration` plus a total row) and
**New workout** starts over.

Vanilla JS + [Vite](https://vite.dev/), fully static. Keeps the screen
awake while a workout runs (where the browser supports it).

```sh
npm install
npm run dev      # local dev server
npm run build    # → dist/, deployed to /workout/
```
