# Changelog

Notable changes to Arcade Games Portal are recorded here. This project remains a no-build static site; existing game routes and mechanics are unchanged.

## 2026-12-30 — Snow Rally (cabinet 06)

### Added
- **Snow Rally**, a sixth original 3D game built with Three.js r170 and vanilla ES modules, with a dedicated landing page (`Games/snow-rally/index.html`), custom gameplay shell (`Games/snow-rally/game.html`), and its own module set: `track.js`, `physics.js`, `world.js`, `textures.js`, `props.js`, `car.js`, `particles.js`, `audio.js` and `game.js`.
- One hand-authored **2.02 km alpine circuit** (2020 samples, ~50 m climb) with five road surfaces (asphalt, compacted snow, fresh snow, ice, slush) plus deep-snow off-road, a 260 m frozen lake, eight checkpoint gates and a finish gantry.
- Three working modes: **Time Trial** (+3 s per missed gate, local best lap), **Checkpoint Rally** (30 s start clock, +14 s clean gate capped at 45 s, +10 s missed-gate penalty, DNF at zero, best clean run) and **Free Drive** (untimed, rolling laps, distance summary).
- Custom arcade-sim rally handling at a fixed 120 Hz: speed-sensitive steering, surface grip/traction/braking tables, slide/drift, handbrake oversteer, snowbank collisions and recovery, suspension/body/wheel/snow animation.
- Procedural PBR-style snow, snowbank, cracked-ice and road texture sets; PMREM environment from a procedural sky; soft sun shadows with a stepped focus rig; frozen-lake planar reflections with oblique near-plane clipping and a fog fallback; pooled snow/wind/spray/drift/brake/impact particles; shared headlight spot with additive volumetric-style beams; post chain with restrained speed blur, vignette, grain and grade.
- Clear, light and heavy snow presets that blend snow density, cloud, fog, wind, light and grip smoothly, and a gradual daylight-to-dusk transition while driving.
- Custom HUD and screens: start/mode card, settings dialog (Auto/Low/Medium/High graphics, particles, shadows, motion blur, camera, sensitivity, volume, vibration, FPS counter, reset defaults), pause, results, share fallback and toasts; fully functional keyboard and touch controls including a landscape layout and portrait rotate hint.
- Purpose-built Web Audio synthesizer for engine, tyres, snow hiss, drift, brakes, wind, storm, countdown, gates, impacts, finish and UI cues, with autoplay-safe unlock, persisted mute and volume.
- Original artwork: `assets/games/snow-rally/logo.svg`, `thumb.webp` (800×500) and `og.jpg` (1200×630), captured from the running game.

### Changed
- Registered `snow-rally` as the sixth entry in `games.js` (Racing & Running, Hard, order 6, glacier-cyan/amber accent) with best-time and best-rally stats; play-count validation now recognises `snow-rally` in `Games/_shared/game-shell.js` and `Games/neon-rush/game.js`.
- Added Snow Rally landing copy to `Games/_shared/landing-data.js`, game-accent and landing theme rules in `site.css` and `Games/_shared/game-landing.css`, and `lap`/`clock` time formatting to `Games/_shared/arcade-game.js` and `site.js`.
- Categories page now supports multiple games on one shelf, so Racing & Running lists both Neon Rush and Snow Rally.
- Updated Home, Explore, Categories, About, Updates, 404, `index.html` static fallback and FAQ / JSON-LD copy from five to six games; added Snow Rally to `sitemap.xml`, `llms.txt`, `updates.js` (2026-12-30 entry) and the main `README.md`.
- Home "Explore games" and hero counts now derive from `games.length`; levels/stages total updated to 16.

### Fixed
- Mobile start-card legibility: at viewports up to 720 px, mode descriptions and bests, the kicker, control hint, start note and segmented controls render at 12 px, and segmented controls get a 40 px minimum height. Lighthouse mobile best-practices for `game.html` rose from 96 (failing `font-size`) to 100.

### Documentation
- Added `Games/snow-rally/README.md`, `Games/snow-rally/ASSET-CREDITS.md` and `SNOW-RALLY-TEST-REPORT.md` (full QA, responsive, accessibility, performance and security evidence for this build).

## Unreleased — post-audit fixes and verification

### Fixed
- **Gameplay boot fallback (F1):** the four shared-shell gameplay pages (`skybound`, `cyber-maze`, `asteroid-escape`, `gravity-shift`) now ship a static boot card inside `#gameRoot` — game name as a real `<h1>`, tagline, description, level tiles and a live status line — styled from `Games/_shared/game-shell.css`. It paints before the scripts arrive, has no fake Start button, and is replaced wholesale when `game-shell.js` mounts. Strict CSP is unchanged (no inline styles).
- **Neon Rush boot (F2):** the start card and its artwork now paint immediately; the full-screen loading veil became a compact, non-blocking status pill (`.nr-boot`, with light-theme and reduced-motion variants). Play is disabled until the `attract` state (`setState()` drives `dom.startButton.disabled` and `launchRun()` is guarded), then focus moves to Play.
- **Fallback navigation shift (F3):** `.static-primary-nav` is a fixed single-row bar of exactly `--header-h`, and the Home static hero mirrors the rendered hero geometry. Layout shift on Home, Explore, Categories, Updates and About dropped from 0.1357 to 0.0000.
- **Landing-page copy (F4):** `Games/_shared/landing-data.js` now carries per-game eyebrows, CTA band title, and an accurate per-game touch note for all five games; `game-landing.js` renders them, the generic "Your best is waiting." band was replaced by a per-game `runBand`, and the personal best renders once. The optional third composition order for Cyber Maze was not added.
- **Date-brittle QA assertion (F10, test harness only):** update-date checks now compare against the real current date.

### Changed (earlier refinement, retained)
- Added meaningful HTML-first headings, summaries, primary actions, direct game-overview links, and fallback primary navigation on Home, Explore, Categories, Updates, and About. JavaScript still replaces each fallback with its interactive page content.
- Added gameplay-specific landing-page composition order, section headings and guidance, and accurate game facts in the artwork captions while retaining the shared semantic renderer.
- Reorganized the shared gameplay HUD into two readable rows on narrow viewports and enlarged shared gameplay buttons to 44px touch targets.
- Changed the four shared-shell Three.js games to cancel their animation-frame loop while paused or the document is hidden, then resume with a reset frame timestamp. Neon Rush retains its existing pause/visibility lifecycle.
- Added keyboard focus wrapping in the shared gameplay pause and end dialogs.
- Replaced per-instance inline accent styles with finite game-ID CSS selectors, moved no-JavaScript game-screen presentation into the shared stylesheet, and removed `unsafe-inline` from meta and response-header CSP policies.

### Verification (22 December 2026 QA batch, local uncompressed server)
- Interaction: 168 passed, 0 failed. Responsive matrix (six widths, both themes): 199 passed, 0 failed. Five-game menu smoke: 5/5 pass. Shared-shell CSP/animation-loop probe: pass. Static audit of 16 HTML files: 0 problems. `node --check`: 18/18 scripts. Internal links: 21 pages, 54 unique internal URLs, 0 broken. Layout-shift probe: 0.0000 on all five platform pages. Page crawl: 17 documents / 21 URLs HTTP 200; the 2 image flags were lazy-load images verified separately (all `.webp` 200, none broken).
- Post-fix Lighthouse, release-candidate summary and the full finding register are in [`POST-FIX-AUDIT.md`](POST-FIX-AUDIT.md); the original audit is in [`AUDIT-REPORT.md`](AUDIT-REPORT.md). These are local lab checks, not physical-device or production-field guarantees.
