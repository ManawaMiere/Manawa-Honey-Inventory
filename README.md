# Manawa Honey Inventory

Stock and shed-transfer tracking for Manawa Honey — two sheds, **Waitawa** (production) and **Mataatua** (labelling/finished goods). A single-file, offline-first PWA. No build step.

## Files

```
index.html       — the entire app: HTML, CSS and JS in one file
manifest.json     — PWA manifest
sw.js             — service worker (offline support)
icon.svg / icon-192.png / icon-512.png
```

## Run it

Open `index.html` in a browser, or serve this folder with any static file server (e.g. `python3 -m http.server`).

- **Local mode** (no Supabase configured): data lives in the browser's `localStorage`.
- **Cloud mode:** the app ships with a built-in Supabase connection (`BUILTIN_CLOUD` in `index.html`) — every device auto-connects, no per-device setup.

## Full documentation

The complete docs set (architecture, database schema, features, known issues, AI-agent rules) is kept **outside this repo**, on the owner's PC. If you're an AI agent working on this code without that folder attached, ask the owner to connect it before making non-trivial changes — see [`AGENTS.md`](AGENTS.md).

## Deploy

Static files, pushed to `main`, served by GitHub Pages. No CI, no build step.
