# Changelog

Notable changes to Arcade Games Portal are recorded here. This project remains a no-build static site; game routes and mechanics are unchanged.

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
