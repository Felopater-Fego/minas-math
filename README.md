# Mina's Math Adventure

Phase 0 foundation, Phase 1 multiplication lessons, Phase 2 time lessons, Phase 3 division lessons, Phase 4 addition, subtraction, mental math, and place-value lessons, Phase 5 multiplication lessons, Phase 6 length and data lessons, and Phase 7 polish. This is a static, offline-first web app. It uses no runtime services or external requests.

## Run locally

Open a terminal in this folder and run:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173`. A local server is needed for the service worker and installable PWA. After the first visit, the service worker caches the app for offline use.

## Self-test

Run `node scripts/self-test.mjs`. It generates the practice set and challenge for every built lesson across 50 seeds, then checks uniqueness, tier ordering, answer calculations, metadata, and multiple-choice options. Time practice uses 30/30/20/10/10 questions across its five tiers. Division sets check the remainder rule and division by zero; Phase 4 checks carrying, borrowing, expanded form, comparisons, and multiplication/division by 10 and 100. Phase 5 checks tens and hundreds products, vertical multiplication carries, and multi-factor multiplication. Phase 6 checks unit conversions, route distances, tally counts, graph scales, and table calculations.

## Progress and settings

Progress is stored in this browser's `localStorage`. The Parent area uses PIN `1234` initially. Export a JSON backup before moving to another device. Real-life reward requests wait for an adult to approve them in the Parent area.

## Project map

- `src/engine/`: seeded question generation.
- `src/lessons/<unit>/`: lesson and generator entry points.
- `src/components/widgets.js`: reusable math visuals.
- `src/worlds.js`: nine theme definitions.
- `characters.json`: guide name and pose asset configuration.
- `rewards.config.js`: reward values and coin rules.
- `service-worker.js`: offline cache.

Phase 7 adds guide pose reactions, reduced-motion support, keyboard focus visibility, and offline precaching for all five guide poses.
