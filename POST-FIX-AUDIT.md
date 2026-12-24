# Arcade Games Portal — Post-Fix Audit and Retest

**Fix pass and QA batch:** 22 December 2026
**Post-fix Lighthouse retest:** 24 December 2026
**Compared against:** [`AUDIT-REPORT.md`](AUDIT-REPORT.md) — the audit of the tree as received (`HEAD` `f2c2087` plus the prior uncommitted refinement)
**Tree:** the same repository; every change described here is still **uncommitted and unpushed**
**Companion documents:** [`AUDIT-REPORT.md`](AUDIT-REPORT.md) · [`MARKETING-AND-QUALITY-REPORT.md`](MARKETING-AND-QUALITY-REPORT.md) · [`CHANGELOG.md`](CHANGELOG.md)

---

## 1. Result at a glance

| ID | Finding (short) | Severity | Audit-start | Post-fix | Evidence |
| --- | --- | --- | --- | --- | --- |
| F1 | Gameplay routes had no static shell or live `<h1>`; paint waited for JS + Three.js | High | Open | **Fixed** | `probe-fixes.mjs` (4/4 shared-shell games), post-fix Lighthouse Cyber Maze |
| F2 | Neon Rush start card was hidden behind a full-screen boot veil; Play stayed live during boot | High | Open | **Fixed** | `probe-fixes.mjs`, post-fix Lighthouse Neon Rush gameplay |
| F3 | Fallback nav caused 0.1357 layout shift on the five platform pages | Medium | Open | **Fixed** | `dbg-cls.mjs` 0.0000 on all five pages; Lighthouse CLS 0.000 |
| F4 | Landing pages repeated generic headings, showed the best score three times, and used one inaccurate touch sentence | Medium | Open | **Fixed (copy / structure); optional third composition order not added** | `probe-fixes.mjs` (5/5 landings), static diff |
| F5 | Neon Rush landing TBT varied between runs | Medium (verification) | Open | **Re-measured under a single load condition**; variance remains host-dependent and is reported, not explained away | Lighthouse table below |
| F6 | Accessibility conformance not proven by Lighthouse 100 | Medium (verification) | Open | **Unchanged — documented limitation** (no screen-reader, zoom/reflow or contrast-matrix session was run) | §7 |
| F7 | Strict-CSP/platform limits and hard-coded host | Low | Open | **Documented, unchanged** | README, `AUDIT-REPORT.md` §8–9 |
| F8 | No `LICENSE` file, lockfile, SBOM or CVE scan | Low | Open | **Not addressed** (out of scope for this pass) | `git status` |
| F9 | Catalogue, filters, FAQ and updates remain JS-rendered | Low | Recorded | **Accepted** architecture trade-off | README, `AUDIT-REPORT.md` §9 |
| F10 | One QA assertion was date-brittle | Low | Recorded | **Fixed** in the external harness; interaction suite now passes | `qa-interact` 168 / 0 |

**Post-fix verdict: PASS WITH LIMITATIONS.** Every High and Medium product finding from the audit-start report (F1–F4) is fixed and verified; F5 is re-measured and reported honestly; the remaining items are verification gaps, hosting caveats or scope decisions, listed in §7. No game mechanics, controls, routes, themes, score keys or navigation were changed.

---

## 2. Fixes implemented after the audit

### F1 — Static boot fallback on the four shared-shell gameplay pages (High → Fixed)

**Files:** `Games/skybound/game.html`, `Games/cyber-maze/game.html`, `Games/asteroid-escape/game.html`, `Games/gravity-shift/game.html`, `Games/_shared/game-shell.css`

- Each gameplay page now ships a lightweight static shell inside `#gameRoot`: `.gs-app.gs-boot[data-state="boot"]` → `.gs-screen.gs-start.is-open` → `.gs-boot__card` with the kicker, a real `<h1 class="gs-title" id="gsBootTitle">` (game name), tagline, description, the three level tiles, a live status line (`Building …`) and a short note.
- Styling lives in `Games/_shared/game-shell.css` (`font-size`-fluid rules, `.gs-boot__status` with a spinner, `prefers-reduced-motion` fallback). No inline styles, so the strict CSP is untouched.
- When `game-shell.js` mounts it replaces `#gameRoot` wholesale; the boot card is only what paints before the scripts arrive. There is no fake Start button in the fallback (`.gs-boot` hides the start actions), so nothing is clickable before the game exists.

### F2 — Neon Rush paints its start card immediately; boot becomes a status pill (High → Fixed)

**Files:** `Games/neon-rush/game.html`, `Games/neon-rush/game.css`, `Games/neon-rush/game.js`

- The start card and its artwork are no longer covered by a full-screen loading veil. `#bootScreen` is restyled as `.nr-boot`: a compact, non-blocking status pill with badge, message, pulse dot and a back link (light-theme variant included, reduced-motion rule included).
- `setState()` now drives the Play button: `dom.startButton.disabled = next !== 'attract'`. `launchRun()` also guards on `['attract', 'paused', 'ended']` and a built `world`, so nothing can start a run during `boot`.
- `init()` hides the boot pill and moves focus to Play once the world and shaders are ready (`attract`). Staged build, `compileAsync`, abort and dispose logic are unchanged.

### F3 — Fallback navigation no longer shifts the page (Medium → Fixed)

**Files:** `site.css`, `index.html` (and the static fallback markup already present in `explore.html`, `categories.html`, `updates.html`, `about.html`)

- `.static-primary-nav` is now a fixed single-row bar of exactly `var(--header-h)` with `inset: 0 0 auto 0`, `flex-wrap: nowrap`, `justify-content: safe center`, horizontal overflow scrolling on narrow screens, the same bottom border and background as the hydrated header. `<main class="page">` already reserves `--header-h` top padding for the fixed header, so the content offset is identical before and after `site.js` swaps the header in.
- The Home static fallback now mirrors the rendered hero's geometry (eyebrow, H1, lead, two action buttons, the five overview links in the rendered link row's place, and the three hero artwork cards), so the desktop hero does not reflow when `pages.js` takes over.

### F4 — Per-game landing copy, no duplicated best-score band, accurate touch notes (Medium → Fixed for copy; third composition order not added)

**Files:** `Games/_shared/landing-data.js`, `Games/_shared/game-landing.js`, `Games/_shared/game-landing.css`

- `landing-data.js` now carries per-game copy fields for all five games: `aboutEyebrow`, `howEyebrow`, `tipsEyebrow`, `objectiveEyebrow`, `ctaEyebrow`, `ctaTitle`, and an accurate per-game `touchNote` (for example Neon Rush's hold-to-steer pads, Skybound's stick plus double-tap jump button, Cyber Maze's D-pad, Asteroid Escape's stick/drag, Gravity Shift's two rotate buttons). The old shared sentence claiming you can "tap the board directly" is gone.
- `game-landing.js` renders those fields (`data.touchNote`, `data.tipsEyebrow`, `data.ctaEyebrow`, `data.ctaTitle`, …) and the old generic `bestBand` ("Your best is waiting.") has been replaced by a per-game `runBand` (CTA eyebrow + title). The personal best is now rendered once as a `[data-lp-best]` value instead of three times.
- **Not done:** the audit listed a third composition order for Cyber Maze as an optional extra. The renderer still has two orders (`action-first`, `world-first`), chosen per game; Cyber Maze keeps `world-first`. This is recorded as an optional leftover, not a blocker.

### Smaller harness fix (F10)

The external interaction suite compared update dates against a hard-coded "today" and a fixed "Dec 18, 2026" string. It now compares against the real current date and ISO-derived readable dates. No product code changed for this.

---

## 3. Finding-by-finding retest

### Fix probes (`probe-fixes.mjs`, external Playwright harness, 390×844 and 1440×900 viewports, Chromium + software WebGL)

Re-run on 24 December 2026 before the Lighthouse batch; log in `evidence/after/probe-fixes.log`.

**Result: 43 PASS, 0 FAIL (`ALL PASS`).**

| Area | What the probe verified | Result |
| --- | --- | --- |
| Static boot fallback — Skybound, Cyber Maze, Asteroid Escape, Gravity Shift | With the game scripts delayed 3 s at the network layer, the boot card and its `<h1>` are visible 500 ms after commit, there is no fake `[data-start-btn]`, no horizontal overflow, and the live shell later replaces the card (one `<h1>`, boot gone); no page errors | 16 PASS (4 per game) |
| Neon Rush boot | With JS delayed, the start card is visible while state is `boot`, Play is disabled, and the boot indicator is a 195 × 57 px pill (not a full-screen veil); at `attract` Play is enabled and the pill is hidden; activating Play enters `playing`; no page errors | 6 PASS |
| Landing pages — all five games | No generic "Your best is waiting." strings; personal best rendered exactly once; per-game eyebrows and CTA band present; no overflow at 390 × 844; no page errors | 20 PASS (4 per game) |
| Landing headings | All five landing pages carry different section headings | 1 PASS |

The probe's headline numbers: before scripts arrive, the four shared-shell pages show their game-name `<h1>` and level tiles with `staticButton: false`; Neon Rush reports `playDisabled: true`, then `{"playDisabled":false,"bootHidden":true,"titleVisible":true}` at `attract`. This is the direct evidence for F1 and F2; the Lighthouse paint timings in §5 were not improved by these changes (see the notes there).

### Layout-shift probe (`dbg-cls.mjs`, LayoutShift observer with normal script loading)

| Route | CLS at audit start | CLS after fixes |
| --- | ---: | ---: |
| `/` | 0.1357 | 0.0000 |
| `/explore.html` | 0.1357 | 0.0000 |
| `/categories.html` | 0.1357 | 0.0000 |
| `/updates.html` | 0.1357 | 0.0000 |
| `/about.html` | 0.1357 | 0.0000 |

---

## 4. QA batch results (22 December 2026, local threaded server on `127.0.0.1:4173`)

All suites were run in one batch after the fixes (log copied to `evidence/after/postfix-batch.log`). The server is Python's `ThreadingHTTPServer` serving the repository uncompressed; it is not a CDN and not the live host.

| Suite | Result | Notes |
| --- | --- | --- |
| `qa-interact.mjs` | **168 passed, 0 failed** | Theme boot/persistence (dark, light, system, invalid, blocked storage), focused mobile menu with scrim/`inert`/scroll lock, Explore URL state and filters, Categories, Updates, About, all five landings, shell finish/best flow, storage validation, hostile URL params, 404. |
| `qa-pages.mjs` | 17 documents / 21 URLs return 200, correct titles, H1s and JSON-LD; **2 image flags, both false positives** | The two flags (`assets/games/cyber-maze/thumb.webp` on `/`, `assets/projects/arcade.webp` and `vaultpay.webp` on `/about.html`) are `loading="lazy"` images that the crawler inspects before scrolling to them. Verified separately with `imgtest.mjs` (scroll-through then check): every `.webp` returns `200 image/webp` and no image is broken. |
| `qa-links.mjs` | 21 pages, 54 unique internal URLs, 27 external URLs listed; **0 broken internal links**, 0 page errors | 10/10 sitemap paths return 200 on the local server. External URLs were listed, not fetched and not guaranteed. |
| `qa-csp-loops.mjs` | **Pass** (Skybound, Cyber Maze, Asteroid Escape, Gravity Shift) | All reach `state=playing`; CSS custom-property probe works under strict CSP; **0 `requestAnimationFrame` schedules while paused**, 4–5 schedules after resume; focus inside the pause dialog; landing tilt `-2.21deg / -0.21deg`; 0 errors. |
| `qa-games-async.mjs` | **5/5 pass** | Attract/boot → playing → paused → playing for every game; canvas 1280×800; play count incremented to 1; no `arcade-recent` key; 0 console or page errors. |
| `qa-responsive.mjs` | **199 passed, 0 failed** — "NO LAYOUT FAILURES" | Same matrix as the audit-start run (six widths 360–1440 px, both themes, mobile menu, canvas fit, horizontal overflow, target sizing, console/network errors). |
| `audit-static.py` | **0 problems** | 16 HTML files: titles, descriptions, canonical, robots, CSP meta, `theme-init.js`, lang/charset/viewport, OG/Twitter, JSON-LD, image alt/dimensions, `rel` on `_blank`, no external assets, one H1. |
| `node --check` | **18/18 project scripts pass** | Vendored Three.js excluded. |
| `dbg-cls.mjs` | **0.0000 on all five platform pages** | See §3. |

---

## 5. Post-fix Lighthouse (local lab, same routes and profiles as the audit)

Post-fix runs (`lh-audit.mjs after`, 24 Dec 2026, same routes, profiles and local uncompressed server as the audit-start run). JSON reports and the summary are in `evidence/after/after-*.json` and `evidence/after/after-summary.json`. Values in parentheses are the audit-start figures from `AUDIT-REPORT.md` §7.

| Route / profile | Perf (before → after) | A11y / BP / SEO (after) | FCP (before → after) | LCP (before → after) | TBT (before → after) | CLS (before → after) | LCP element (after) |
| --- | ---: | --- | ---: | ---: | ---: | ---: | --- |
| Home — mobile | 86 → **92** | 100 / 100 / 100 | 1.8 → 1.8 s | 3.3 → 3.3 s | 30 → 30 ms | 0.139 → **0.000** | static `p.hero__lead` |
| Home — desktop | 100 → 98 | 100 / 100 / 100 | 0.4 → 0.4 s | 0.7 → 0.7 s | 0 → 110 ms | 0.05 → **0.000** | Neon Rush thumbnail (`fetchpriority="high"`) |
| Explore — mobile | 86 → **92** | 100 / 100 / 100 | 1.8 → 1.9 s | 3.3 → 3.2 s | 40 → 70 ms | 0.139 → **0.000** | static `p.page-head__lead` |
| Neon Rush landing — mobile | 73 → 64 | 100 / 100 / 100 | 1.4 → 1.2 s | 3.1 → 3.2 s | 850 ms\* → 2,710 ms | 0.008 → 0.008 | `h1.lp-title` |
| Cyber Maze gameplay — mobile | 60 → 39 | 100 / 100 / 100 | 5.5 → 6.6 s | 6.4 → 7.4 s | 210 → 930 ms | 0 → 0 | hydrated `h1#gsStartTitle` |
| Neon Rush gameplay — mobile | 41 → 35 | 100 / 100 / 100 | 3.6 → 3.6 s | 6.5 → 6.5 s | 1,600 → 4,620 ms | 0.001 → 0.002 | hydrated start-title `span` |

\* The audit-start landing TBT was 140 ms in the 21 Dec clean run and 850 ms in the 22 Dec audit-start run (F5).

What the retest does and does not show:

- **No accessibility, best-practices or SEO regressions.** All six post-fix routes score 100 / 100 / 100 with no failing weighted audits (`failed: []`), matching audit start. Total byte weights are 395 KiB (Home), 391 KiB (Explore), 356 KiB (Neon landing) and 962–1,021 KiB (gameplay) — uncompressed local transfers, not production sizes.
- **The F3 layout-shift fix is visible in Lighthouse.** CLS fell 0.139 → 0 on Home and Explore mobile and 0.05 → 0 on Home desktop; every post-fix route reports CLS ≤ 0.008, and the dedicated probe (§3) reports 0.0000 on all five platform pages.
- **Home and Explore mobile Performance rose (86 → 92); the three WebGL-heavy routes scored lower than the audit-start run.** This run recorded much larger main-thread costs on those routes — Neon Rush gameplay boot-up time 6.6 s → 11.1 s with a longest task of 3.4 s (was 1.4 s), main-thread work 9.4 s → 14.3 s; Cyber Maze boot-up 4.1 s → 5.4 s; landing main-thread work grew with it. The batch ran on the same desktop while a normal interactive Chrome session was open (≈ 50 % total CPU at the end of the batch), and the audit-start run had already shown the same ordering flip on the landing page (140 ms clean vs 850 ms). These single-run numbers are therefore reported as **host-dependent lab variance under F5, not as a proven regression or improvement from the fixes**.
- **The boot fixes (F1/F2) are verified by the probes in §3, not by these paint timings.** On Cyber Maze the measured LCP element is still the hydrated live `h1#gsStartTitle` (the live start screen's title is larger than the static boot card's `<h1>`), and Lighthouse's throttled FCP/LCP did not move in the expected direction in this run. The static boot content genuinely paints before the game scripts arrive — that is what `probe-fixes.mjs` demonstrates with a 3 s script delay — but this lab run does not claim a measured LCP improvement on gameplay routes.
- **Still local lab only.** No field (CrUX/INP) data, no production CDN/compression, no physical-device runs; the figures are not production transfer or field-performance estimates.

---

## 6. Design and anti-slop review after the fixes

- **Landing pages** now read as five different cabinets: each has its own section eyebrows, CTA band title, touch note and win condition, and the personal best appears once. The shared renderer still guarantees the same landmarks, headings and metadata structure on every page.
- **Gameplay boot** shows real content immediately on all five games: the Neon Rush start card with its hover-cycle artwork and a small status pill, and the four shared-shell boot cards with the game name, tagline and level list. No blank `#gameRoot`, no full-screen loading veil.
- **Platform pages** no longer jump when scripts arrive, so the HTML-first fallback is now invisible in normal use rather than a visible flash-and-shift.
- **What was deliberately not restyled:** game mechanics, HUD layout, route structure, colour tokens, typography, copy voice elsewhere, and the existing card/FAQ/update designs. The pass removed the specific templated patterns the audit evidenced rather than redesigning working screens.

---

## 7. Remaining limitations and not tested

- **Accessibility (F6):** Lighthouse Accessibility 100 on the measured routes is automated evidence only. No NVDA/VoiceOver session, 200%/400% zoom and reflow check, complete contrast-pair matrix, switch/voice-control test or reduced-motion audit of every game effect was performed. Do not describe the site as WCAG-certified.
- **Real devices:** all gameplay testing used desktop Chromium with software WebGL (SwiftShader). No physical phone, tablet, touch gesture, audio output or frame-rate measurement was taken.
- **Game depth:** the automated suites cover boot → playing → paused → resumed for every game plus the finish/best flow on Cyber Maze. Full three-sector/three-island completion, every key binding, deliberate loss and revival branches, share/clipboard fallback and long-session memory cleanup were not exhaustively re-tested in this pass.
- **Performance (F5):** Lighthouse numbers are simulated-throttling lab runs against an **uncompressed** local Python server. Host load moves the scores (F5); the values in §5 are one run under the stated conditions and are not field data or production transfer estimates. No CrUX/INP/FPS/thermal measurements exist.
- **Hosting / security (F7):** `frame-ancestors`, HSTS and cache headers only apply where `vercel.json` or `_headers` are honoured; GitHub Pages ignores both, leaving only the meta CSP. Canonicals, OG URLs, sitemap and `llms.txt` are hard-coded to the Vercel origin. No CSP reporting endpoint.
- **Supply chain (F8):** Three.js r170 is vendored with its MIT header, but the repository has no `LICENSE`, lockfile, SBOM or CVE scanner. Not changed in this pass.
- **JS-rendered content (F9):** catalogue cards, filters, FAQ and updates are still injected by `pages.js`; only headings, summaries and links exist without JavaScript.
- **F4 leftover:** the optional third landing composition order for Cyber Maze was not added.
- **External links and live host:** external URLs were listed but not fetched; the live Vercel deployment and remote GitHub repository were not modified or re-probed in this pass.
- **Publishing:** nothing was committed, pushed, deployed or posted.

---

## 8. Repository state

- All work sits on the existing dirty working tree on top of `f2c2087`; `git status` shows the previously modified files plus new `CHANGELOG.md`, `AUDIT-REPORT.md` updates, `POST-FIX-AUDIT.md`, `MARKETING-AND-QUALITY-REPORT.md` and `evidence/` (`audit-start/` and `before/` captures; `after/` screenshots, Lighthouse JSON, `after-summary.json`, `probe-fixes.log`, `postfix-batch.log`; `video/` contact sheets and QC logs for the promo films).
- No commit, no push, no deployment.
- **No game logic, controls, routes, themes, storage keys, scores or navigation were changed** by the post-audit fixes; only boot/fallback presentation, header geometry, landing copy/data and the pause-button/Play gating described above.
- The external QA harness lives outside the repository in `C:\Users\hamzz\AppData\Local\Temp\opencode\qa\`; it is not part of the product.
