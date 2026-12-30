# Arcade Games Portal

A hand-built, zero-build browser arcade with **six original 3D games**, game-specific worlds and artwork, and local-only progress. No accounts, no ads, no installs. Every game has a real landing page and a full-screen gameplay page: five are short three-level (or three-sector) runs, and the sixth — Snow Rally — is a full 2.02 km alpine rally circuit with Time Trial, Checkpoint Rally and Free Drive modes.

The site is plain HTML, CSS and JavaScript. Every route is a real static file, so direct URLs, refresh, Back and Forward all work, and the repository deploys as-is to any static host, including GitHub Pages.

- **Live site:** <https://arcade-game-hub-coral.vercel.app/>
- **Developer:** [Muhammad Hamza](https://github.com/hamzza07x)

---

## The collection

| # | Game | Category | Run structure | Local records |
| --- | --- | --- | --- | --- |
| 01 | **Neon Rush** | Racing & Running | 3 sectors: City Drive (35s), Neon Velocity (40s), Cyber Overdrive (45s) | Best score |
| 02 | **Skybound** | Platformer | 3 floating islands with 90 / 100 / 110s countdowns, double jump, crystals, checkpoints | Best score, best run time |
| 03 | **Cyber Maze** | Puzzle & Adventure | 3 procedural labyrinths (9 / 13 / 17-cell grids), keys, doors, sentinels, fog-of-war minimap | Best score, best escape time |
| 04 | **Asteroid Escape** | Space Survival | 3 sectors × 40s, 3 hull plates, near-miss scoring, energy cells that repair hull | Best score |
| 05 | **Gravity Shift** | Physics & Skill | 3 gravity tunnels (240 / 280 / 320 units), four surfaces, bars, gaps, checkpoints | Best score, best completion time |
| 06 | **Snow Rally** | Racing & Running | 2.02 km alpine circuit, 8 checkpoint gates, 5 road surfaces plus deep snow, frozen lake, Time Trial / Checkpoint Rally / Free Drive, clear/light/heavy weather, day-to-dusk drift | Best lap time, best clean rally time |

Each game includes:

- A landing page at `Games/<id>/` (also served as `/Games/<id>/index.html`) with key art, overview, how to play, controls, objective, tips, best score and Play links.
- A gameplay page at `Games/<id>/game.html` with start, pause and end overlays, HUD readouts, Play Again, Back to Arcade, synthesized sound with mute, and Share Score.
- Full keyboard and touch controls; touch pads replace the keyboard on phones and tablets.
- Share text (the shared-shell games use `I scored [score] in [game name]! Can you beat me? [game link]`; Snow Rally shares its time, clean gates and top speed), copied to the clipboard with a selectable fallback when the clipboard is blocked.

---

## Pages and navigation

The primary navigation is **Home**, **Explore Games**, **Categories**, **Updates**, **About**.

| Route | Purpose |
| --- | --- |
| `index.html` | Home: hero and featured artwork, featured games, recently added, popular games ranked by local runs started, latest updates, visible FAQ, call to action |
| `explore.html` | Live search, category and difficulty filters, sort (Featured / A–Z / Easiest first / Newest), grid/list view. State is URL-driven (`?q=&category=&difficulty=&sort=&view=`) |
| `categories.html` | Five genre cards; selecting one shows the genre description and its game(s) — Racing & Running shows both Neon Rush and Snow Rally. Refresh-safe via `?category=<slug>` |
| `updates.html` | Recent Development Updates from `updates.js`, filterable by category |
| `about.html` | Developer profile, grouped skills, selected projects, experience and certifications, platform notes and verified links |
| `404.html` | Not-found page with root-absolute links so it also works from nested URLs |

Site chrome (header, mobile menu, theme toggle, footer) is injected by `site.js`; page bodies are rendered by `pages.js` from the centralized registries in `games.js` and `updates.js`. Platform routes include HTML-first headings, summaries, direct game links and primary navigation; `pages.js` replaces that fallback with the interactive page after JavaScript loads. Game overviews and gameplay routes also retain no-JavaScript explanations, and `404.html` is plain static HTML with all recovery links already in the document.

Recent Development Updates are centralized in `updates.js`. The log accepts only completed, verifiable work, newest first, at most five entries. Categories are fixed to `UI`, `Performance`, `Security`, `Games` and `Features`; dates use `YYYY-MM-DD`.

---

## Architecture

```
Browser
  ├─ HTML route (real file, unique metadata, CSP meta, preloads, JSON-LD)
  ├─ theme-init.js (synchronous external boot, theme before first paint)
  ├─ site.css (design tokens, components, responsive + motion rules)
  ├─ games.js / updates.js (central config)
  ├─ site.js (chrome, menu, theme, formatting, storage validation)
  ├─ pages.js (per-page renderer keyed off <body data-page>)
  └─ Games/<id>/game.html
       ├─ arcade-game.css / arcade-game.js (theme, storage, formatting)
       ├─ game-shell.css / game-shell.js (shared gameplay chrome, HUD, overlays)
       ├─ audio.js / touch.js (shared Web Audio and touch input)
       ├─ vendor/three.module.min.js (Three.js r170, vendored)
       ├─ <game>/game.js + world.js (world, rules, loop)
       └─ snow-rally/ (custom shell: track.js, physics.js, world.js, textures.js,
            props.js, car.js, particles.js, audio.js, game.js)
```

Snow Rally is the one cabinet with its own gameplay shell (`Games/snow-rally/game.html`, `game.css`, `game.js`). It still loads `Games/_shared/arcade-game.js` for theme, storage, formatting and toasts, and the vendored Three.js module, but keeps a rally-specific HUD, settings drawer, touch pads and three game modes in its own modules. Its `audio.js` is a purpose-built synthesizer for engine, tyres, wind, snow and impacts.

- **No build step and no runtime dependencies** beyond the vendored Three.js module loaded on gameplay pages.
- **Real routes:** root pages are `.html` files; game landings are directories with `index.html`. Internal links are relative so the site works from a domain root or a subpath.
- **Theming:** `theme-init.js` reads `arcade-theme` (validated to `light` / `dark`), falls back to `prefers-color-scheme`, and sets `data-theme` plus `theme-color` before CSS paints. The toggle persists the choice for the whole site, including gameplay pages.
- **Rendering safety:** all dynamic HTML goes through `escapeHtml` / `esc`; no user-supplied string is inserted as HTML. `innerHTML` is used only with escaped or static trusted templates.

### Controls

| Game | Keyboard | Touch |
| --- | --- | --- |
| Neon Rush | ←/→ or A/D steer, ↑/W boost, ↓/S brake, P/Esc pause, M mute | Hold pads: steer left/right, brake, boost |
| Skybound | WASD or arrows move, Space jump (double jump in air), P/Esc pause | Virtual stick + jump button |
| Cyber Maze | WASD or arrows move, P/Esc pause | On-screen D-pad |
| Asteroid Escape | WASD or arrows move, P/Esc pause | Virtual joystick + boost/brake pads |
| Gravity Shift | A/← rotate left, D/→ rotate right, Space rotate clockwise, P/Esc pause | ↺ and ↻ gravity-rotate buttons |
| Snow Rally | W/↑ throttle, S/↓ brake then reverse, A/D or ←/→ steer, Space handbrake, C camera, R recover, P/Esc pause, M mute | Hold pads: Left/Right steer, Go throttle, Brake, Handbrake |

---

## Security

- **Content Security Policy on every HTML page** via `<meta http-equiv="Content-Security-Policy">`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self' blob:; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`. There are no inline scripts, style attributes, or third-party script, style or font origins. Game accents are selected from finite CSS rules; gameplay and landing interactions update CSS properties through external JavaScript.
- **Real response headers** in `vercel.json` and `_headers` (Netlify / Cloudflare Pages style) add `frame-ancestors 'none'`, `upgrade-insecure-requests`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` and immutable caching for `/assets/*`.
- **No secrets, no backend, no analytics, no third-party requests.** Fonts, Three.js, icons, images and scripts are all self-hosted.
- **Validated local input:** `arcade-theme` accepts only `light` / `dark`; `arcade-play-stats` accepts only known game ids, whole positive numbers clamped to 999,999; best-score and best-time readers accept only finite positive numbers. Storage access is wrapped in `try/catch` so blocked storage never breaks a page.
- **URL input:** Explore, Categories and Updates params are parsed with allow-lists (`q` truncated to 80 characters, categories/difficulty/sort/view/category validated against known values) and rendered as text, never as HTML.
- **External links** open with `target="_blank" rel="noopener noreferrer"`; `window.open` is not used.
- **CSP caveat:** the `<meta>` CSP cannot express `frame-ancestors`; clickjacking protection relies on the HTTP header rules. GitHub Pages ignores `_headers` and `vercel.json`, so on GitHub Pages only the meta policy applies and does not provide the response-header framing protections.

---

## Performance and accessibility

- Three.js r170 is vendored once and loaded only on gameplay pages; the hub, landings, updates and about pages stay light.
- Fonts are self-hosted WOFF2 (Bricolage Grotesque variable and Inter variable) with `font-display: swap`, preloaded on every page, and system fallbacks.
- Images are compressed WebP/JPEG/PNG with explicit `width`/`height`; hero and card images are eager/high priority, below-the-fold images are lazy-loaded and `decoding="async"`.
- Gameplay scenes use procedural low-poly geometry, shared materials and object pooling; render loops stop while gameplay is paused or the document is hidden, and renderers, geometries, materials and textures are disposed on `pagehide`.
- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, logical heading order, skip link, visible focus rings, `aria-current`, labeled controls, native `<details>` FAQ, and reduced-motion rules.
- The mobile menu is a modal-style panel: it locks scroll, marks `main` and the footer `inert`, traps Tab focus, closes on Escape and returns focus to the toggle.

---

## SEO and answer-engine metadata

- Unique `<title>`, meta description, canonical URL, robots meta, Open Graph and Twitter card tags on every route. Canonical origin: `https://arcade-game-hub-coral.vercel.app`.
- `sitemap.xml`, `robots.txt` and `llms.txt` at the site root.
- Structured data: `WebSite` + `FAQPage` on Home (the FAQ schema mirrors the six visible questions exactly), `CollectionPage` + `ItemList` + `BreadcrumbList` on Explore and Categories, `WebPage` + `BreadcrumbList` on Updates, `AboutPage` + `Person` + `BreadcrumbList` on About, `VideoGame` + `BreadcrumbList` on each game landing, and `WebSite` + `Person` on gameplay pages where applicable.
- `404.html` ships `<meta name="robots" content="noindex">`.
- The `/Games/<id>/` landing pages are the canonical URLs for each game; the `/Games/<id>/game.html` pages are the playable routes.

---

## Privacy and local storage

Everything is stored in `localStorage` on the visitor's device; nothing is uploaded. My Favorites and Recently Played were removed, along with their `arcade-favorites` and `arcade-recent` keys.

| Key | Contents |
| --- | --- |
| `arcade-theme` | `dark` or `light` |
| `arcade-play-stats` | Per-game count of runs started, used for the Home "popular on this device" list (known ids only, clamped) |
| `arcade-muted` | Shared gameplay sound preference (`0` / `1`) |
| `arcade-muted-neon-rush` | Neon Rush sound preference |
| `arcade-best-neon-rush` | Neon Rush best score |
| `arcade-best-skybound`, `arcade-best-cyber-maze`, `arcade-best-asteroid-escape`, `arcade-best-gravity-shift` | Best score per game |
| `arcade-best-time-skybound` | Best Skybound run time |
| `arcade-best-time-cyber-maze` | Best Cyber Maze escape time |
| `arcade-best-time-gravity-shift` | Best Gravity Shift completion time |
| `arcade-muted-snow-rally` | Snow Rally sound preference |
| `arcade-best-time-snow-rally` | Snow Rally best Time Trial lap (seconds) |
| `arcade-best-rally-snow-rally` | Snow Rally best clean Checkpoint Rally run (seconds) |
| `arcade-snow-settings-v1` | Snow Rally settings: quality preset, particle density, camera view, shadows, motion blur, sensitivity, volume, vibration, FPS readout, weather, start light and last mode (validated and clamped on read) |

A play is counted when a run actually starts (Start or Play Again), not when a link is clicked.

---

## Branding and assets

Every file under `assets/` is referenced by the site; there are no unused assets.

| Path | Contents |
| --- | --- |
| `assets/brand/` | `logo-mark.svg` (platform mark), `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `og-image.jpg` (1200×630 social card), `muhammad-hamza.webp` (developer photo) |
| `assets/games/<id>/` | `logo.svg` wordmark, `thumb.webp` (800×500 gameplay thumbnail), `og.jpg` social image |
| `assets/fonts/` | `bricolage-grotesque-latin-var.woff2`, `inter-latin-var.woff2` |
| `assets/tech/` | 28 technology logos used by the About skills grid |
| `assets/social/` | 7 social/contact icons used on About and in the footer |
| `assets/projects/` | 6 project thumbnails (800×500 or 800×400 WebP) |
| `favicon.svg`, `favicon.ico` | Root favicons |

**Credits and licenses**

- **Three.js r170** — MIT License, © Three.js Authors (vendored at `Games/_shared/vendor/three.module.min.js`).
- **Bricolage Grotesque** and **Inter** — SIL Open Font License 1.1; Latin variable WOFF2 files served locally.
- **Tech logos** (`assets/tech/`) — from [Devicon](https://devicon.dev/) (MIT License); all trademarks belong to their respective owners.
- **Social icons** (`assets/social/`) — from [Simple Icons](https://simpleicons.org/) (CC0 1.0 Universal).
- Platform logo mark, icons, social card, game wordmarks and gameplay thumbnails were created for this project.

---

## Run locally

From the project root:

```bash
python -m http.server 8000
```

Open <http://localhost:8000/>. A local server is recommended so ES modules and `localStorage` behave consistently. Python's simple server does not map unknown paths to `404.html`; visiting `/404.html` directly reproduces the not-found page.

### Deployment

- **Vercel:** `vercel.json` supplies the security headers and asset caching. No build command or output directory is needed beyond the repository root.
- **Netlify / Cloudflare Pages:** `_headers` supplies the same headers.
- **GitHub Pages:** the repository root is the site root. Every route is a real `.html` file and all internal links are relative; Pages ignores `_headers` / `vercel.json`, so the `<meta>` CSP remains the active policy.

If the production domain changes, update the canonical / Open Graph URLs in the HTML files, `sitemap.xml`, `robots.txt` and `llms.txt`.

---

## Project structure

```
index.html                 Home
explore.html               Explore Games
categories.html            Categories
updates.html               Recent Development Updates
about.html                 About
404.html                   Not-found page
site.css                   Design system, themes, components, responsive rules
site.js                    Header/footer, navigation, menu, theme, formatting, storage
pages.js                   Renderers for Home, Explore, Categories, Updates, About
games.js                   Central game and category registry
updates.js                 Recent Development Updates config
theme-init.js              External pre-paint theme boot
favicon.svg / favicon.ico  Favicons
site.webmanifest           Web app manifest
robots.txt / sitemap.xml / llms.txt
vercel.json / _headers     Host security and caching rules
assets/                    Brand, games, fonts, tech, social and project images
Games/
  _shared/
    vendor/three.module.min.js   Vendored Three.js r170
    arcade-game.css / .js        Shared gameplay tokens, theme, storage, helpers
    game-shell.css / .js         Shared gameplay shell, HUD, overlays, share
    game-landing.css / .js       Shared landing layout and renderer
    landing-data.js              Per-game landing copy
    audio.js / touch.js          Shared Web Audio and touch controls
  neon-rush/                 index.html, game.html, game.css, game.js, world.js, audio.js
  skybound/                  index.html, game.html, game.css, game.js
  cyber-maze/                index.html, game.html, game.css, game.js
  asteroid-escape/           index.html, game.html, game.css, game.js
  gravity-shift/             index.html, game.html, game.css, game.js
  snow-rally/                index.html, game.html, game.css, README.md, ASSET-CREDITS.md,
                             game.js, track.js, physics.js, world.js, textures.js,
                             props.js, car.js, particles.js, audio.js
```

---

## Verification notes

See [`AUDIT-REPORT.md`](AUDIT-REPORT.md) for the original audit (findings F1–F10, baseline Lighthouse and remaining risk areas), [`POST-FIX-AUDIT.md`](POST-FIX-AUDIT.md) for the post-fix retest and finding-by-finding evidence, [`SNOW-RALLY-TEST-REPORT.md`](SNOW-RALLY-TEST-REPORT.md) for the Snow Rally build, QA, responsive and performance evidence, [`MARKETING-AND-QUALITY-REPORT.md`](MARKETING-AND-QUALITY-REPORT.md) for the promo-video and LinkedIn package verification, and [`CHANGELOG.md`](CHANGELOG.md) for the list of changes.
Snow Rally also has its own [`Games/snow-rally/README.md`](Games/snow-rally/README.md) and [`Games/snow-rally/ASSET-CREDITS.md`](Games/snow-rally/ASSET-CREDITS.md).

All checks below were run in headless Chrome with local Playwright scripts against a local Python `ThreadingHTTPServer` (uncompressed). Logs, Lighthouse JSON and screenshots are kept in `evidence/` (`audit-start/`, `before/`, `after/`).

- **Fix probes (`probe-fixes.mjs`, 24 Dec 2026): 43 passed, 0 failed.** With game scripts delayed 3 s, the four shared-shell gameplay pages paint their static boot card (game name as a real `<h1>`, tagline, level tiles) before any game JavaScript arrives, with no fake Start button; Neon Rush shows its start card immediately with Play disabled in `boot` and the old full-screen veil reduced to a compact status pill; all five landing pages show per-game copy and render the personal best once.
- **QA batch (22 Dec 2026):** 168 interaction checks passed / 0 failed; 199 responsive checks across six widths (360–1440 px) in both themes passed / 0 failed; gameplay smoke tests passed 5/5 (attract → playing → paused → resumed); the shared-shell CSP/animation-loop probe passed (0 `requestAnimationFrame` schedules while paused); `node --check` passed on 18/18 project scripts; the static audit of 16 HTML files found 0 problems; the internal link crawl found 0 broken links. The page crawl's 2 image flags were lazy-loaded images verified separately as HTTP 200 and not broken.
- **Layout shift:** the LayoutShift probe reports 0.0000 on Home, Explore, Categories, Updates and About (0.1357 before the fallback-header fixes).
- **Lighthouse, post-fix run (24 Dec 2026, simulated throttling, uncompressed local server):** Accessibility, Best Practices and SEO scored 100 / 100 / 100 on all six routes. Performance: Home mobile 92 (CLS 0.139 → 0.000), Home desktop 98 (CLS 0.05 → 0.000), Explore mobile 92 (CLS 0.139 → 0.000), Neon Rush landing mobile 64, Cyber Maze gameplay mobile 39, Neon Rush gameplay mobile 35. The three WebGL-heavy routes scored lower in this run than at audit start (73 / 60 / 41) while a normal desktop Chrome session was sharing the CPU; landing TBT has ranged from 140 ms to 2,710 ms across runs. These are single lab runs, not field data, and no production performance is claimed. The gameplay cost is Three.js startup and world construction under four-times CPU throttling and software WebGL.
- **Marketing package:** the 9:16 and 16:9 promo films and LinkedIn post were built from genuine captured site footage and an original synthesized soundtrack; `MARKETING-AND-QUALITY-REPORT.md` records FFprobe/FFmpeg QC, claim traceability and what was not tested. Nothing was uploaded, posted or pushed.
