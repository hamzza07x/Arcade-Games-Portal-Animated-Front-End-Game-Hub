# Arcade Games Portal

A hand-built browser arcade with **13 complete games**, one visual language, and no accounts, ads, or installs. The landing page is a collection-first hub: filter by category, search by title, save favourites, jump back into recent games, and launch a random title when you cannot decide.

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
- Dark and light themes with a warm ivory light palette and layered-glass dark palette
- Responsive layouts, a mobile menu, accessible focus states, and a reduced-motion mode
- Animated boot screen and game-launch overlay
- Lazy game code: the hub loads metadata and artwork, not every game script

### Shared game shell

All new games use the same standalone page chrome in `Games/_shared/`:

- Matching branding, theme toggle, category label, and back-to-arcade navigation
- A responsive stage, HUD, side panels, controls list, and personal-best panel
- Theme persistence through the shared `arcade-theme` key
- Shared helpers for best-score storage, number and time formatting, toasts, and vibration
- Web Audio tones in Simon Says; no external media requests

---

## Tech stack

- **HTML5** — semantic structure
- **CSS3** — custom properties, grid and flex layouts, layered surfaces, 3D transforms
- **Vanilla JavaScript** — rendering, filtering, game loops, CPU opponents, and persistence
- **Inline SVG** — icons and bespoke card artwork
- **Canvas 2D** — Snake, Tetris, Pong, and Breakout
- **Google Fonts** — Bricolage Grotesque + Inter, with system fallbacks

No frameworks, build step, or runtime dependencies.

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
style.css                     Hub design system and themes
script.js                     Hub rendering, search, filters, favourites, recent, launch
games.js                      Central game registry (single source of card truth)
thumbnail-art.js              Bespoke inline SVG artwork for every card
favicon.svg                   Brand favicon
Games/
  _shared/
    arcade-game.css            Shared standalone game-page chrome
    arcade-game.js             Theme, best-score, formatting, toast, vibration helpers
  Snake game/
    index.html                 Original Snake cabinet landing page (preserved)
    game/
      index.html               Playable Snake game (preserved)
  tetris/                      index.html + game.js
  pong/                        index.html + game.js
  breakout/                    index.html + game.js
  2048/                        index.html + game.js
  minesweeper/                 index.html + game.js
  memory-match/                index.html + game.js
  tic-tac-toe/                 index.html + game.js
  connect-four/                index.html + game.js
  reaction-time/               index.html + game.js
  simon-says/                  index.html + game.js
  whack-a-mole/                index.html + game.js
  rock-paper-scissors/         index.html + game.js
```

The Snake folder name contains a space, so its paths are URL-encoded by the browser; it remains at the original location.

---

## Storage

Everything is stored in `localStorage` on the visitor's device:

- `arcade-theme` — `dark` or `light`
- `arcade-favorites` — array of saved game IDs
- `arcade-recent` — the last six launched games
- Per-game best keys such as `arcade-best-tetris`, `arcade-best-2048`, and `arcade-wins-pong`
- Minesweeper also stores per-difficulty bests: `arcade-best-minesweeper-beginner`, `-intermediate`, and `-expert`
- Snake keeps its original keys: `snakeHighScoreEasy`, `snakeHighScoreMedium`, `snakeHighScoreHard`, `snakeDifficulty`, and `snakeBoardTheme`

No data leaves the browser.

---

## Live demo

<https://arcade-game-hub-coral.vercel.app/>
