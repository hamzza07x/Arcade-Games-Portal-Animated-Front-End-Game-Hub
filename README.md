# Arcade Games Portal

A hand-built browser arcade with **14 complete games**, one visual language, and no accounts, ads, or installs. The landing page is a collection-first hub: filter by category, search by title, save favourites, jump back into recent games, and launch a random title when you cannot decide. Every cabinet opens on its own overview page with artwork, instructions, controls, tips, and a direct Play button before the game itself starts.

The whole project is vanilla HTML, CSS, and JavaScript. Game code is loaded only when a game is launched.

---

## The collection

| Game | Category | Players | Local record |
| --- | --- | --- | --- |
| Snake | Classic Arcade | 1 | Best score per difficulty |
| Tetris | Classic Arcade | 1 | Best score |
| Pong | Classic Arcade · Multiplayer | 1–2 | CPU wins |
| Breakout | Classic Arcade | 1 | Best score |
| 2048 | Puzzle | 1 | Best score |
| Minesweeper | Puzzle | 1 | Best time per difficulty |
| Memory Match | Puzzle | 1 | Best moves |
| Tic Tac Toe | Strategy · Multiplayer | 1–2 | CPU wins |
| Connect Four | Strategy · Multiplayer | 1–2 | CPU wins |
| Reaction Time | Casual | 1 | Best average (ms) |
| Simon Says | Casual | 1 | Best level |
| Whack-a-Mole | Casual | 1 | Best score |
| Rock Paper Scissors | Casual | 1 | Best streak |
| Neon Rush | Classic Arcade | 1 | Best score |

Every game includes its own instructions, start and restart controls, pause or game-over flow where it applies, keyboard and touch support, a personal-best hook, and a link back to the arcade.

---

## Features

### The hub

- Generated entirely from `games.js` — cards are never duplicated in HTML
- Instant title search with partial matching, a clear button, and an empty state
- Category filters for Classic Arcade, Puzzle, Casual, Strategy, and Multiplayer
- Favourites and recently played, both saved locally
- Personal bests surfaced on each card from the same storage keys the games write to
- Random launch limited to playable titles
- A **What's New?** feed with dated, categorised release notes and optional game links
- Dark and light themes with a warm ivory light palette and layered-glass dark palette
- Responsive layouts, a mobile menu, accessible focus states, and a reduced-motion mode
- Animated boot screen and game-launch overlay
- Lazy game code: the hub loads metadata and artwork, not every game script

### Game landing pages

Every cabinet opens on a dedicated overview before gameplay:

- Bespoke artwork, category and difficulty, a plain-language introduction, how to play, controls, objective, tips, and a prominent Play button
- Shared landing chrome in `Games/_shared/` with per-game copy in `landing-data.js` and per-game accents and motifs
- Thirteen shared landings that keep their own identity; Snake keeps its original cabinet-style landing, extended with a compact briefing of steps, controls, objective, and tips
- Gameplay on a separate `game.html` page, so browser Back returns to the overview and a second Back returns to the hub
- Shared overviews prefetch the play page while idle; gameplay code still loads only when needed
- A no-JavaScript fallback with direct links to the game and the library

### Neon Rush

Neon Rush is the arcade's first 3D cabinet, kept deliberately isolated from the rest of the site:

- Three.js r170 is vendored under `Games/neon-rush/vendor/` and imported only by the game page — the hub and every other cabinet stay plain HTML/CSS/JS
- A procedural night city with instanced buildings, streetlights and lane markers, pooled plasma barriers and energy orbs, blob shadows and a bounded particle pool
- Three sectors — City Drive, Neon Velocity and Cyber Overdrive — with increasing speed, tighter hazard gaps and a persistent local best
- Keyboard steering plus large hold-to-steer, boost and brake pads on touch screens; no page scroll while playing
- Synthesized Web Audio cues for pickups, hits, sector clears and game over, with a persisted mute toggle
- Share Score uses the Clipboard API and falls back to a fully selected, selectable message when the browser blocks clipboard writes

### Shared game shell

Most standalone games use the same page chrome in `Games/_shared/`:

- Matching branding, theme toggle, category label, and back-to-overview navigation
- A responsive stage, HUD, side panels, controls list, and personal-best panel
- Theme persistence through the shared `arcade-theme` key
- Shared helpers for best-score storage, number and time formatting, toasts, and vibration
- Web Audio tones in Simon Says; Neon Rush synthesizes its own pickup, collision, sector and game-over cues with a mute toggle

Neon Rush uses the same helpers and shared overview data, but its game page runs a full-screen dark cabinet shell instead of the light/dark stage chrome. Its header links back to its overview, while the end screen offers Back to Arcade to return to the hub.

### Navigation and themes

The usual route is **hub → game overview → gameplay → game overview → hub**. Gameplay headers and end-of-run dialogs return to the matching overview, while footers keep an "All games" link to the hub. Browser Back and Forward follow the same path. Neon Rush is the exception at the finish line: its Overview links return to its landing page, but the end screen's Back to Arcade button goes straight to the hub.

`arcade-theme` is read before first paint on the hub, every overview, and every gameplay page. Toggling the theme anywhere updates that saved value, and the next page opens in the same theme. The light and dark palettes cover instructions, overlays, dialogs, touch controls, and the updates feed.

### What's New?

The hub's **What's New?** feed is driven by `updates.js`:

- `date` — `YYYY-MM-DD`; entries are sorted newest first automatically
- `title`, `category`, `version`, and `description`
- `games` — an optional array of game IDs, linked to their overview pages

Categories live in `ARCADE_UPDATE_CATEGORIES`: New Game, Feature, Improvement, Bug Fix, Performance, and Announcement. Add an entry only when the work is actually shipped; the feed shows an empty state when there is nothing to report.

---

## Tech stack

- **HTML5** — semantic structure
- **CSS3** — custom properties, grid and flex layouts, layered surfaces, 3D transforms
- **Vanilla JavaScript** — rendering, filtering, game loops, CPU opponents, and persistence
- **Inline SVG** — icons and bespoke card artwork
- **Canvas 2D** — Snake, Tetris, Pong, and Breakout
- **WebGL / Three.js r170** — Neon Rush's procedural night city, loaded only on its game page
- **Web Audio API** — synthesized cues, with no audio files
- **Google Fonts** — Bricolage Grotesque + Inter, with system fallbacks

No build step and no CDN runtime dependencies. Three.js is vendored locally for the one 3D cabinet.

---

## Run locally

From the project root:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>.

All game pages are ordinary static files, so the collection also works from any static host. A local server is recommended so relative paths and storage behave consistently.

---

## Project structure

```
index.html                    Collection hub
style.css                     Hub design system, themes, and updates feed
script.js                     Hub rendering, search, filters, favourites, recent, launch, updates
games.js                      Central game registry (single source of card truth)
updates.js                    Dated developer updates and category list
thumbnail-art.js              Bespoke inline SVG artwork for every card
favicon.svg                   Brand favicon
Games/
  _shared/
    arcade-game.css            Shared standalone game-page chrome
    arcade-game.js             Theme, best-score, formatting, toast, vibration helpers
    game-landing.css           Shared overview-page layout and themes
    game-landing.js            Overview renderer, navigation, and prefetching
    landing-data.js            Per-game overview copy (single source of truth)
  Snake game/
    index.html                 Custom Snake overview (preserved)
    game/
      index.html               Playable Snake game (preserved)
  tetris/                      index.html overview + game.html + game.js
  pong/                        index.html overview + game.html + game.js
  breakout/                    index.html overview + game.html + game.js
  2048/                        index.html overview + game.html + game.js
  minesweeper/                 index.html overview + game.html + game.js
  memory-match/                index.html overview + game.html + game.js
  tic-tac-toe/                 index.html overview + game.html + game.js
  connect-four/                index.html overview + game.html + game.js
  reaction-time/               index.html overview + game.html + game.js
  simon-says/                  index.html overview + game.html + game.js
  whack-a-mole/                index.html overview + game.html + game.js
  rock-paper-scissors/         index.html overview + game.html + game.js
  neon-rush/                   index.html overview + game.html + game.js + world.js + audio.js
    vendor/
      three.module.min.js      Vendored Three.js r170, loaded only by Neon Rush
```

The Snake folder name contains a space, so its paths are URL-encoded by the browser; it remains at the original location.

---

## Storage

Everything is stored in `localStorage` on the visitor's device:

- `arcade-theme` — `dark` or `light`
- `arcade-favorites` — array of saved game IDs
- `arcade-recent` — the last six launched games
- Per-game best keys such as `arcade-best-tetris`, `arcade-best-2048`, and `arcade-wins-pong`
- `arcade-best-neon-rush` and `arcade-muted-neon-rush` — Neon Rush's best score and sound preference
- Minesweeper also stores per-difficulty bests: `arcade-best-minesweeper-beginner`, `-intermediate`, and `-expert`
- Snake keeps its original keys: `snakeHighScoreEasy`, `snakeHighScoreMedium`, `snakeHighScoreHard`, `snakeDifficulty`, and `snakeBoardTheme`

No data leaves the browser.

---

## Live demo

<https://arcade-game-hub-coral.vercel.app/>
