# Arcade Games Portal

A hand-built, zero-build browser arcade with **exactly five 3D games**, one shared liquid-glass design language, and local-only progress. No accounts, no ads, no installs. Every cabinet has its own landing page, its own gameplay shell, and a full three-level (or three-sector) run you can finish in one sitting.

The project is vanilla HTML, CSS and JavaScript. Pages are real static routes — direct URLs, refresh, browser Back and Forward all work, and the whole site deploys as-is to GitHub Pages.

---

## The collection

| # | Game | Category | Run structure | Local records |
| --- | --- | --- | --- | --- |
| 01 | **Neon Rush** | Racing & Running | 3 sectors: City Drive (35s), Neon Velocity (40s), Cyber Overdrive (45s) | Best score |
| 02 | **Skybound** | Platformer | 3 floating islands with 90 / 100 / 110s countdowns, double jump, crystals, checkpoints | Best score, best run time |
| 03 | **Cyber Maze** | Puzzle & Adventure | 3 procedural labyrinths (9 / 13 / 17-cell grids), keys, doors, sentinels, fog-of-war minimap | Best score, best escape time |
| 04 | **Asteroid Escape** | Space Survival | 3 sectors × 40s, 3 hull plates, near-miss scoring, energy cells that repair hull | Best score |
| 05 | **Gravity Shift** | Physics & Skill | 3 gravity tunnels (240 / 280 / 320 units), four surfaces, bars, gaps, checkpoints | Best score, best completion time |

Each game has:

- A dedicated landing page (`Games/<id>/index.html`) with artwork, overview, how to play, controls, objective, tips and a Play button.
- A full gameplay page (`Games/<id>/game.html`) with start, pause and end overlays, score / timer / level / best readouts, Play Again, Back to Arcade, synthesized sound with mute, and a Share Score action.
- Keyboard and complete touch controls — touch pads fully replace the keyboard on phones and tablets.
- Share text in the exact format `I scored [score] in [game name]! Can you beat me? [game link]`, copied to the clipboard with a pre-selected, selectable fallback when the clipboard is blocked.

---

## Platform pages

Seven independent routes share one header, footer and theme. The active nav item is marked on every page and the brand/theme controls work from every route.

| Route | What it does |
| --- | --- |
| `index.html` | Home: hero **“ENTER THE WORLD OF ARCADE.”**, Explore Games and Play Random Game actions, featured games, recently added, popular games ordered by real local play counts, latest updates, footer |
| `explore.html` | Live search, genre and difficulty filters, favorites-only toggle, sort (Featured / A–Z / Easiest first / Newest), grid/list switch, favorite toggles |
| `categories.html` | Five category cards; selecting one shows the genre description and its game (`?category=<slug>` is refresh-safe) |
| `favorites.html` | Games saved with the heart button, stored in `localStorage`, with an empty state |
| `recently-played.html` | Last six launched cabinets, recorded automatically from `localStorage`, with a clear-history action |
| `updates.html` | Changelog from `updates.js`, newest first, filterable by New Game, Feature, Improvement, Bug Fix, Performance and Announcement |
| `about.html` | What the arcade is, how it is built, and what it stores |

Header and footer are injected by `site.js`; each page body is rendered by `pages.js` from the `window.ARCADE_GAMES` registry in `games.js`.

---

## Gameplay shell

The four new cabinets share `Games/_shared/game-shell.css`, `game-shell.js`, `audio.js` and `touch.js`. A game supplies only its Three.js world and rules; the shell provides:

- Responsive stage with a locked viewport (no gameplay scrolling).
- HUD for score, time, level, best and an optional extra meter (Hull for Asteroid Escape, Charge for Gravity Shift).
- Start, pause, end, share and fallback overlays with consistent actions.
- Web Audio cues through `window.ArcadeAudio` and a persisted mute preference (`arcade-muted`).
- Touch hosts through `window.ArcadeTouch`: virtual stick, jump button, D-pad, hold pads and Gravity Shift’s rotate pad.
- Best-score and best-time persistence, saved when a run ends.

Neon Rush keeps its own bespoke full-screen cabinet markup and CSS, but uses the same vendored Three.js build, the same theme key, the same share text and the same explore/landing routes.

### Controls at a glance

| Game | Keyboard | Touch |
| --- | --- | --- |
| Neon Rush | ←/→ or A/D steer, ↑/W boost, ↓/S brake, P/Esc pause, M mute | Hold pads: steer left/right, brake, boost |
| Skybound | WASD or arrows move, Space jump (double jump in air), P/Esc pause | Virtual stick + jump button |
| Cyber Maze | WASD or arrows move, P/Esc pause | On-screen D-pad |
| Asteroid Escape | WASD or arrows move, P/Esc pause | Virtual joystick |
| Gravity Shift | A/← rotate left, D/→ rotate right, Space rotate clockwise, P/Esc pause | ↺ and ↻ gravity-rotate buttons |

---

## Design and themes

- Premium liquid-glass surfaces on a deep dark palette and a warm ivory light palette, with a per-game accent pair pulled from the registry.
- `arcade-theme` is read before first paint on every page, landing page and gameplay page, so there is no theme flash. Toggling the theme anywhere updates the saved value for the whole site.
- Mobile-first layouts tested at 360, 375, 390, 430, tablet and desktop widths: no horizontal overflow, safe-area padding, and gameplay pages that never scroll while playing.
- Accessible focus states, reduced-motion support, semantic headings, `aria-current` navigation and dialog semantics on overlays.

---

## Performance

- Three.js r170 is vendored once at `Games/_shared/vendor/three.module.min.js` and imported only by gameplay pages. The hub, landings, updates and about pages stay light.
- Scenes are procedural low-poly geometry with shared geometries, materials and canvas textures.
- The four new games stay within a budget of 200 live world objects using object pools (traffic/orbs, rocks/cells/shards, hazard gaps/bars, particles).
- Renderer pixel ratio is capped per game; render loops pause when the run is paused.
- Renderers, geometries, materials and textures are disposed on `pagehide`, so leaving a game releases GPU memory.

---

## Tech stack

- **HTML5 / CSS3** — static pages, custom properties, grid/flex, layered glass, 3D transforms.
- **Vanilla JavaScript** — rendering, routing helpers, search/filter/sort, local persistence, audio, touch input.
- **Three.js r170** (vendored, no CDN) — all five 3D scenes.
- **Web Audio API** — synthesized sound cues, no audio files.
- **Inline SVG** — icons and card artwork.
- **Google Fonts** — Bricolage Grotesque and Inter, with system fallbacks.

No build step. No runtime dependency beyond the Google Fonts stylesheet.

---

## Run locally

From the project root:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>. A local server is recommended so ES modules and `localStorage` behave consistently.

### Deployment

The repository root is the site root. Every route is a real `.html` file and all internal links and module imports are relative, so **GitHub Pages** (and any static host) serves it directly from the branch root without a build step, custom server or rewrite rules.

---

## Project structure

```
index.html                 Home
explore.html               Explore Games
categories.html            Categories
favorites.html             My Favorites
recently-played.html       Recently Played
updates.html               Updates
about.html                 About
site.css                   Multi-page design system, themes and responsive rules
site.js                    Header/footer, navigation, theme, favorites, recent, play stats
pages.js                   Renderers for all seven routes
games.js                   Central game registry (5 cabinets, categories, accents, record keys)
updates.js                 Changelog entries and categories
thumbnail-art.js           Inline SVG card artwork
favicon.svg                Brand favicon
Games/
  _shared/
    vendor/three.module.min.js   Vendored Three.js r170
    game-shell.css / .js         Shared gameplay shell (HUD, overlays, share, lifecycle)
    audio.js                     Shared Web Audio helper
    touch.js                     Shared touch-control helpers
    game-landing.css / .js       Shared landing-page layout and renderer
    landing-data.js              Per-game landing copy
    arcade-game.css / .js        Shared theme, storage and formatting helpers
  neon-rush/               index.html, game.html, game.css, game.js, world.js, audio.js
  skybound/                index.html, game.html, game.css, game.js
  cyber-maze/              index.html, game.html, game.css, game.js
  asteroid-escape/         index.html, game.html, game.css, game.js
  gravity-shift/           index.html, game.html, game.css, game.js
```

---

## Storage

Everything is stored in `localStorage` on the visitor’s device; nothing is uploaded.

| Key | Contents |
| --- | --- |
| `arcade-theme` | `dark` or `light` |
| `arcade-favorites` | Array of saved game IDs |
| `arcade-recent` | Last six launched games with timestamps |
| `arcade-play-stats` | Per-game launch counts used for the home “popular” list |
| `arcade-muted` | Shared gameplay sound preference (`0` / `1`) |
| `arcade-muted-neon-rush` | Neon Rush sound preference |
| `arcade-best-<id>` | Best score for each of the five games |
| `arcade-best-time-skybound` | Best Skybound run time |
| `arcade-best-time-cyber-maze` | Best Cyber Maze escape time |
| `arcade-best-time-gravity-shift` | Best Gravity Shift completion time |
