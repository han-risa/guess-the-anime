# Guess the Anime

🌐 **Live site:** [guessanime.hanrisa.my.id](https://guessanime.hanrisa.my.id)

A portrait quiz for anime fans. You're shown a character; you name the
character, the anime they appear in, and take a swing at its rating.

## How to play

- **Endless mode** — keep going as long as you like; the runs never stop.
- **Fixed 10-round sprint** — a tight ten-question run to test how deep your
  watchlist really goes.

Character and anime data is pulled live from the [Kitsu](https://kitsu.io) API.

## Dev Log

A running log of what's been uploaded and patched. Also browsable live at
[guessanime.hanrisa.my.id/devlog](https://guessanime.hanrisa.my.id/devlog).

### Unreleased — Jul 14, 2026
- **Added:** In-app Dev Log page at `/devlog` (mirrored here).
- **Fixed:** Rating input now forced to 1–10 or blank — no more silently clamped values.
- **Improved:** Bonus rating guess scores only within ±0.4 of the true Kitsu score.
- **Improved:** Character images preloaded via a 4-deep buffer refilled every 2.5s (respects Kitsu rate limits).

### v1.0 — Core game — Jul 13, 2026
- **Added:** Endless mode and Fixed 10-round sprint.
- **Added:** Live character & anime data from the Kitsu API.
- **Added:** Fuzzy name/title matching with a bonus rating guess.
- **Added:** Persistent best score and lifetime rounds (localStorage).
- **Added:** Offline seed character fallback when the API is unreachable.

### perf — Load-time pass — Jul 14, 2026
- **Improved:** Non-critical fonts (Clash Display, Plus Jakarta Sans) load deferred/non-blocking.
- **Improved:** Framer Motion tree-shaken via LazyMotion.
- **Added:** Vercel immutable cache headers for hashed assets.

### feat — SEO & metadata — Jul 14, 2026
- **Added:** Open Graph, Twitter, and canonical meta tags → guessanime.hanrisa.my.id.
- **Added:** robots.txt.
- **Added:** Developer credit link to Han-Risa (hanrisa.my.id).

## Tech stack

- [Vite](https://vite.dev) + [React](https://react.dev) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [Framer Motion](https://www.framer.com/motion/) for animation
- [Kitsu API](https://kitsu.docs.apiary.io/) for anime & character data
- Deployed on [Vercel](https://vercel.com)

## Getting started

```bash
# install dependencies
npm install

# start the dev server
npm run dev

# type-check, lint, and build for production
npm run build

# preview the production build
npm run preview
```

## Credits

- **Data** by [Kitsu](https://kitsu.io)
- **Developed by** [Han-Risa](https://hanrisa.my.id)
