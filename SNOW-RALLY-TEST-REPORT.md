# Snow Rally — Test Report

Snow Rally is the sixth cabinet of Arcade Games Portal: a 3D winter rally game built with Three.js r170 and vanilla ES modules. This report records what was verified for the Snow Rally build, how each check was run, the measured results, and what remains unverified.

All tests were executed on **30–31 December 2026** against a local static server serving the repository root (`http://127.0.0.1:4173`). The QA harness (Playwright-core scripts, Lighthouse CLI, screenshots and JSON outputs) lives outside the repository in the local test folder and is intentionally not committed, in line with the project rule that temporary captures and logs stay out of git.

> **Scope of evidence.** Everything below is automated or emulated testing in headless Chrome on one laptop. No physical phone, tablet, Safari/iOS, Firefox, screen reader or production/Vercel deployment was tested for this report. Where a result is limited by that, it is called out.

---

## 1. Status at a glance

| Area | Status | Basis |
| --- | --- | --- |
| Game implementation (track, car, physics, rendering, VFX, audio, HUD, settings, three modes) | **COMPLETE** | Code review, `node --check`, functional runs in headless Chrome |
| Portal integration (registry, Home, Explore, Categories, About, Updates, sitemap, `llms.txt`, landing copy, artwork) | **COMPLETE** | Portal regression script, zero console errors, zero failed requests |
| Snow Rally landing page (sections, CTAs, next-game links, both themes) | **COMPLETE** | Automated landing check + screenshot review |
| Functional QA (modes, penalties, bests, settings, persistence, controls, reverse, pause, results, share, corrupted storage) | **COMPLETE** | Functional, reverse and touch scripts, all with empty console logs |
| Responsive layout and themes (360–1920 px, dark + light, desktop + emulated mobile) | **COMPLETE** | 138 automated checks with zero issues, plus post-fix mobile re-check and screenshot review |
| Accessibility (Lighthouse + semantics, focus, keyboard, reduced motion) | **COMPLETE** | Lighthouse accessibility **100** on all 10 audited pages; no screen-reader session performed |
| Security review (CSP compatibility, no dynamic code, validated storage, no remote assets) | **COMPLETE** | Static grep review and CSP inspection |
| Desktop GPU performance | **PARTIALLY VERIFIED** | Headless Chrome on one integrated GPU (Intel Iris Xe); no discrete GPU, physical phone or other browser |
| Software-rendering fallback | **PARTIALLY VERIFIED** | SwiftShader boots to the menu and enters driving, but at only a few frames per second |
| Lighthouse | **COMPLETE** (audits run) | 10 routes/forms; platform pages strong, `game.html` performance is low in the throttled lab (27 mobile / 54 desktop) and documented |
| Live deployment of the final commit | **NOT VERIFIED** | Local static server only; production delivery of the final push was not inspected |

---

## 2. Environment and method

| Component | Detail |
| --- | --- |
| OS / hardware | Windows laptop, 13th Gen Intel Core i5-1334U (12 logical processors), 15.7 GB RAM, Intel Iris Xe Graphics (ANGLE D3D11 in headless Chrome) |
| Browser | Google Chrome **159.0.8154.113**, headless (`--headless=new` for Playwright; Lighthouse 12.8.2 spawned its own HeadlessChrome/159) |
| Automation | `playwright-core` scripts (Chromium launched with the installed Chrome executable), Node.js v22.23.5, Lighthouse CLI 12.8.2 |
| Server | Python 3.12 `ThreadingHTTPServer` on `127.0.0.1:4173`, serving the repository root (not Vercel) |
| Mobile emulation | Playwright contexts with smaller viewports, `isMobile: true`, `hasTouch: true` and device-scale-factor 1; Lighthouse's built-in mobile emulation (4× CPU slowdown, 150 ms RTT / ~1.6 Mbps simulated throttling) |
| Software rendering | Chrome flags `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` (ANGLE Vulkan on SwiftShader) |
| Debug hooks | Functional tests load `game.html?debug=1`, which exposes `window.__snowRallyDebug` (state, race, vehicle, world, audio, track, settings, `autopilot`, `resolveGate`, `skipCountdown`, `timeScale`, `endRun`, etc.). Without `?debug=1` the object is not created. |

**Reading the numbers.** FPS and timing figures come from a shared laptop running a desktop session, with run-to-run variation of roughly ±20 %. They are lab measurements, not field data. Lighthouse runs against a local server with simulated network/CPU throttling; its `game.html` runs scored far lower than the GPU-backed interactive lab, and the GPU path inside Lighthouse was not separately instrumented. Both sets of numbers are reported as measured.

---

## 3. Functional test matrix

All functional scripts listened for `console` errors/warnings and `pageerror`. Every Snow Rally script listed below finished with **zero** console logs (an empty array); the only message seen anywhere in the suite was the pre-existing Neon Rush `AudioContext` autoplay warning during `portal-regress.mjs` (§6).

| Script (local QA folder) | What it exercises | Result |
| --- | --- | --- |
| `sr-func1.mjs` | Time Trial via UI: Start button state, 3-2-1-GO countdown, autopilot lap, gate resolution, finish, results card, record/best storage, play count, share text | Pass |
| `sr-func2.mjs` | Settings dialog and persistence across reload, Reset defaults, Low/Medium/High tiers, weather/start-light selections, Free Drive keyboard run (W/A/Space/ArrowDown), camera cycle, mute, recover, pause/resume, visibility auto-pause, end free drive, back to menu | Pass |
| `sr-func3.mjs` | Checkpoint Rally countdown clock, clean-gate bonus and cap, clean sweep result, best clean time, eight forced missed gates → DNF, unchanged best, DNF share text, Time Trial missed-gate penalty and second-run best update | Pass |
| `sr-func4.mjs` | Restart stage from pause, pause → End free drive → results, share fallback when `navigator.share` is unavailable, Change mode, Enter-to-restart on results, Run again button | Pass |
| `sr-touch.mjs` | Emulated phone (390×844) menu fit, Auto tier, touch pad interaction (Go, steer, brake), page-scroll lock, theme toggle persistence, pause hiding pads, landscape layout | Pass |
| `sr-mobile.mjs` | Emulated mobile Free Drive with pads, portrait rotate hint, landscape driving, corrupted `localStorage` resilience, corrupted mute/best/play-stats handling | Pass |
| `sr-reverse.mjs` | Free Drive reverse: hold `ArrowDown` from rest, check `reversing`, gear, speed, HUD text | Pass |
| `sr-adaptive2.mjs` | Adaptive quality under sustained heavy load (see §8.4) | Pass (tier drops observed; see note on toast sampling) |
| `sr-mobile-css.mjs` | Post-fix mobile menu check at 360×740, 390×844, 430×932 and 844×390 (fonts, touch-control heights, overflow, logs) | Pass |
| `sr-landing.mjs` | Snow Rally landing: reveal animations, section anchors, play CTA hrefs, next-game links, floating badge containment, overflow, both themes | Pass |
| `portal-regress.mjs` | Portal pages, six landings and boot + start of the five existing games (see §6) | Pass |
| `resp-matrix.mjs` | 7 pages × 9 viewports × 2 themes + 12 Snow Rally menu checks (see §5) | Pass, `issues: []` |

### 3.1 Mode rules verified

| Mode | Evidence from the runs |
| --- | --- |
| **Time Trial** | Start via the UI → countdown → driving. Autopilot completed a lap in **123.18 s** with 8/8 clean gates; the results record showed `02:03.18`, `arcade-best-time-snow-rally` stored `123.18`, and `arcade-play-stats` became `{"snow-rally":1}`. Share text was populated. Forcing 8 missed gates (`resolveGate(false)` × 8) produced a **+24 s** penalty, final time = lap time + 24 s, stats text `+24s (8 missed)`, and the missed-gate tag on the record. A second, faster run (`00:34.00` in the speeded test) replaced the stored best. |
| **Checkpoint Rally** | Countdown clock starts at **00:30**. Each clean gate added **+14 s** (observed clock text and events `Gate NN clean · +14s on the clock`, capped at 45 s). A clean sweep lap in 123.18 s produced `Clean sweep — new record.`, best `arcade-best-rally-snow-rally = 123.18`, and results stats Clean best 2:03.18 / 8 gates clean / 8 of 8 / top speed / Penalties None. Eight forced missed gates added +10 s penalties each with no clock bonus, the clock hit zero, the run ended as **DNF** with `Out of time.` and kicker `Checkpoint rally · clock expired`; the stored best was unchanged and the share text read "clock ran out after 0/8 clean gates". |
| **Free Drive** | Starts immediately with no countdown; HUD timer label becomes `Drive time` and the rally clock card is hidden. Laps are tracked and roll over. Ending from the pause menu (`End free drive`) shows the `Mountain miles.` results card with distance, laps, clean gates, top speed and driving time; no best time is written. |
| **Gates** | Gate cleaning uses the plane-crossing lateral offset against the gate half-width (3.1 m). Clean and missed outcomes were both exercised directly, and the HUD gate pips updated to clean/missed states. |

### 3.2 Controls verified

| Input | Verified behaviour |
| --- | --- |
| `W` / `ArrowUp` | Free Drive accelerated from rest to **49 km/h**, HUD `049` km/h, gear 2 (second probe: touch Go pad to 44 km/h, gear 1) |
| `S` / `ArrowDown` | Braked from 40 km/h to 0; held from rest it reversed to **30.5 km/h** (`reversing: true`, `gear: -1`, HUD speed `030`, gear `R`) with zero console logs |
| `A` / `D`, `ArrowLeft` / `ArrowRight` | Steering changed heading (touch Left pad: yaw +0.435 rad while held); release cleared input |
| `Space` | Handbrake produced a slide (speed 69 → 36 km/h, slide factor 0.899) |
| `C` | Cycles camera Chase → Wide (far) → Bonnet → Chase; HUD/mode unaffected |
| `R` | Recovered the car from 24 m off the racing line with the event `Recovered to the racing line` |
| `Esc` / `P` | Pauses and resumes; opening Settings and closing it keeps state consistent |
| `M` | Toggles mute and `aria-pressed`; state persisted |
| `Enter` | Restarts into the countdown from the results screen; Run again button also works |
| Tab visibility | Hiding the tab while driving triggered the automatic pause |
| Touch pads | Pointer capture + multi-touch: Go, Left/Right, Brake and Handbrake all registered; `aria-hidden` on `#touchControls` is `true` outside driving/countdown and `false` while driving; a mouse-wheel over the page during driving kept `scrollY` at 0 |

### 3.3 Settings, weather, time of day and persistence

- Graphics preset buttons **Low / Medium / High** applied tiers 0 / 1 / 2; Low disabled the effective shadow pass; switching back restored the earlier tier.
- Snow particles, camera view, soft shadows, motion blur, vibration, FPS readout, sensitivity and volume persisted in `arcade-snow-settings-v1` and survived a reload. **Reset defaults** restored the defaults.
- Weather **Heavy** and **Clear** and start light **Dusk** were stored in settings; with Clear + Dusk the HUD showed `Clear · Dusk`, the `evening` value rose while driving to **0.655**, and the setting reset in the menu.
- Toggling the portal theme from the Snow Rally top bar (light → dark → light) persisted in `arcade-theme`.

### 3.4 Corrupted storage resilience

With malformed values injected into `localStorage` — settings `quality:"ultra"`, `particles:900`, `camera:"orbit"`, `shadows:"yes"`, `motionBlur:3`, `sensitivity:99999`, `volume:-50`, `vibrate:null`, `fps:1`, `weather:"meteor"`, `tod:"midnight"`, `mode:"timeattack"`; invalid best times; a broken `arcade-play-stats`; and garbage in the mute key — the game:

- fell back to `quality: "auto"`, clamped sensitivity to 200 and volume to 0, and reset the remaining fields to defaults;
- ignored invalid best times (stored best read as `null`);
- rebuilt play stats to `{"snow-rally":1}` after starting a run;
- ignored the garbage mute value;
- kept Start enabled and started normally, with zero console errors or warnings.

---

## 4. Share and results behaviour

- On the results card, **Share result** uses `navigator.share` when the browser provides it; otherwise it reveals the `[data-share-fallback]` panel, fills it with the run summary and link, and copies it via the clipboard API (or selects the text). With `navigator.share` forced unavailable the panel appeared with the message `Copied to clipboard — paste it anywhere.` and Snow Rally/Free Drive text.
- Time Trial share text, Checkpoint Rally clean-sweep and DNF share text were each populated and read back from the DOM.
- Results actions verified: **Run again** (mouse/tap), **Enter** (keyboard), **Share result**, **Change mode** (returns to the start screen), **Back to Arcade** (link to the portal).

---

## 5. Responsive, theme and mobile evidence

### 5.1 Automated responsive matrix

`resp-matrix.mjs` checked **138 rows**:

- **126 static rows** — 7 pages (`/`, `/explore.html`, `/categories.html?category=racing-running`, `/updates.html`, `/about.html`, `/Games/snow-rally/index.html`, `/Games/gravity-shift/index.html`) × 9 viewports (360×740, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080) × 2 themes (dark, light). Mobile widths used `isMobile`/`hasTouch`.
- **12 Snow Rally menu rows** — 6 viewports (360, 430, 768, 1024, 1440, 1920) × 2 themes, with `quality: "low"` pre-seeded in `localStorage` purely to shorten each boot in the matrix (it is not the Auto suggestion).

Result: `issues: []` — no document exceeded the viewport width, the stored theme was applied on every row, every page had its heading, no console messages, and Start was enabled on every Snow Rally menu. Screenshots were captured for Home, landing, Explore and Updates at all nine dark widths, selected light-theme sizes, and Snow Rally menus in both themes; the reviewed set showed no clipped headings, overlapping controls or unreadable panels.

### 5.2 Mobile legibility and layout after the final CSS pass

Lighthouse's first mobile run of `game.html` failed the `font-size` audit (51.24 % of text ≥ 12 px; several menu labels rendered at 8.6–11 px). The `@media (max-width: 720px)` block in `game.css` now sets the mode descriptions, mode bests, kicker, keyboard/touch hint, start note and segmented-control buttons to **12 px**, and gives segmented buttons a **40 px** minimum height. Re-measured with Lighthouse afterwards: best-practices **96 → 100**, `font-size` no longer listed as failing. Re-measured menu layout (`sr-mobile-css.mjs`):

| Viewport | Card bounds | Scroll width vs viewport | Text ≥ 12 px | Segmented button height | Overflowing children | Logs |
| --- | --- | --- | --- | --- | --- | --- |
| 360×740 | left 10, right 350, top 62, bottom 1061 (overlay scrolls) | 360 = 360 | mode small/b, hint, note, kicker, segmented all `12px`; description `12.48px` | 40 px | none | `[]` |
| 390×844 | left 10, right 380, top 62, bottom 1044 | 390 = 390 | same, `12px` | 40 px | none | `[]` |
| 430×932 | left 10, right 420, top 62, bottom 1021 | 430 = 430 | same, `12px` | 40 px | none | `[]` |
| 844×390 (landscape) | left 42, right 802, top 52, bottom 462 | 844 = 844 | compact desktop-scale type (`9.6–11 px`), description `13.12px` | 30 px | none | `[]` |

Portrait phones scroll the start card inside its overlay to reach the lower controls; Start engine, mode cards and weather/start-light controls are readable at 12 px and within the viewport width. In landscape the wider layout keeps Start engine, Settings and Arcade on screen with the personal-best block below the fold and the rotate hint hidden — the menu is usable but its type stays compact, which is the main remaining mobile-polish caveat.

### 5.3 Emulated touch and orientation

- **Auto tier on the emulated phone:** the 390×844 touch run reported `tier: 2` and `autoTier: 2`; the responsive-matrix rows force Low only to keep the multi-viewport matrix fast.
- **Portrait driving:** Go, Brake, Left and Right pads responded via touch/pointer events; the rotate hint (`Rotate for the widest view`) rendered in portrait; pause hid the pads (`aria-hidden="true"`).
- **Landscape driving (844×390):** rotate hint `display: none`; the touch bar measured 844×70 px; the canvas resized to a 1688×780 buffer at DSF 2; driving continued.
- **Touch targets:** steering 68 px, Go 78 px, handbrake 52 px, brake ≥ 58 px in the ≤ 720 px layout (from the stylesheet), segmented menu buttons 40 px.

---

## 6. Portal integration and regression

`portal-regress.mjs` ran against the final portal files:

| Check | Result |
| --- | --- |
| Home | Title contains "Six Free 3D Browser Games"; 5 Snow Rally links (hero/Explore/Recent/landing routes as designed); zero console logs/errors |
| Explore | 6 game cards; filter **Racing & Running** shows Neon Rush + Snow Rally; `?category=racing-running` deep link works |
| Categories | H1 `Five genres. Six worlds.`; Racing & Running shelf holds 2 cards; deep link works |
| Updates / About / 404 | Snow Rally entry and copy render; zero errors |
| Six landing pages | All six render without broken images or horizontal overflow, each with 3 game CTAs; screenshots reviewed |
| Snow Rally landing in detail | All 16 `.lp-reveal` elements reached `is-in`; sections About the game / How to play / CTA / Next game present; Play links point to `../../Games/snow-rally/game.html`; next-game links to Neon Rush, Asteroid Escape and Cyber Maze; float badge (140–273 px) sits inside the art frame (126–695 px); zero console logs in dark and light |
| Existing five games: boot + Start | Neon Rush 1688 ms, Skybound 767 ms, Cyber Maze 662 ms, Asteroid Escape 633 ms, Gravity Shift 700 ms; all reached their HUD; `startOpen: false` after launch |

One message appeared during the regression run only: Neon Rush logged a benign `AudioContext` autoplay-policy warning in headless Chrome before a user gesture, which is expected browser behaviour and not a regression from Snow Rally. All requests and asset checks returned without failures.

---

## 7. Accessibility and security review

### 7.1 Accessibility

- **Lighthouse accessibility: 100** on all 10 audited routes/forms (home, explore desktop + mobile, categories, updates, Snow Rally landing desktop + mobile, Snow Rally game desktop + mobile). **SEO: 100** on all 10.
- Snow Rally uses real `button`/`a`/`dialog` semantics, labelled sliders and segmented controls, `aria-pressed` on toggles, `aria-hidden`/`inert` synced with open overlays, focus moved into dialogs and `Escape` to close, and `prefers-reduced-motion` rules to trim transitions and the boot-bar animation.
- Canvas gameplay is inherently visual; keyboard access covers every menu and dialog, while actual driving requires key or pointer/touch input. No screen-reader walkthrough was recorded for this report, and the touch pads are explicitly hidden from assistive tech because they are direct-manipulation controls.

### 7.2 Security review (static)

- **No dynamic code:** a grep of `Games/snow-rally/**` found no `eval(`, `new Function`, `document.write`, `insertAdjacentHTML`, `innerHTML`, `outerHTML` or `javascript:` URLs.
- **CSP-compatible:** `game.html` and `index.html` contain no inline `<script>`, inline event handlers or `style=` attributes; the only inline style mechanism is CSSOM (`element.style.*`) which CSP allows. Scripts are external module/classic files covered by `script-src 'self'`; dynamic strings are set with `textContent`. Both pages carry the meta CSP and are served under the same `Content-Security-Policy` as the rest of the site (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; media-src 'self' blob:; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` in `vercel.json` and `_headers`).
- **No remote dependencies at runtime:** the only external URLs in Snow Rally files are canonical/Open Graph/JSON-LD metadata and the share-text constant. Three.js is the vendored r170 module in `Games/_shared/vendor/`; no fetch/XHR/WebSocket/CDN requests are made by the game.
- **Storage validation:** all `localStorage` access is wrapped in `try/catch`; settings fields are validated against allow-lists or clamped, best times accept only finite positive numbers, play counts are integer-clamped to 999,999, and invalid data was tested to fall back safely (§3.4).
- **Links:** no `target="_blank"` links appear on the Snow Rally landing or game pages; every link is a plain same-tab anchor.
- **Landing rendering:** `game-landing.js` renders registry data with `escapeHtml`; no user-supplied HTML is injected.

---

## 8. Performance and boot evidence

### 8.1 Boot to interactive menu (GPU-backed, 1440×900, High)

Two final `sr-boot.mjs` runs, headless Chrome with `--autoplay-policy=no-user-gesture-required`, debug logging on:

| Measure | Run 1 | Run 2 |
| --- | --- | --- |
| Time to interactive menu (`readyMs`) | 9 071 ms | 8 280 ms |
| `createTrack` / vehicle + audio mark | 999 / 1 001 ms | 1 030 / 1 033 ms |
| `createWorld` | 3 805 ms | 3 504 ms |
| Precompile mark | 4 128 ms | 3 808 ms |
| First render pass — scene | 4 635 ms | 4 233 ms |
| First render pass — post | 103 ms | 64 ms |
| First frame rendered | 8 868 ms | 8 106 ms |
| Procedural textures mark | 2 169 ms | 2 021 ms |
| Environment map (PMREM) mark | 2 798 ms | 2 464 ms |
| Menu FPS over 2.5 s | 35.1 (p50 25.1 ms, p95 41.8 ms) | 41.3 (p50 24.8 ms, p95 41.3 ms) |
| NaN / infinite geometry check | none (`out: []`) | none (`out: []`) |
| Console errors / warnings | none (debug info logs only) | none (debug info logs only) |

Earlier runs of the same build on this laptop measured 7.4–7.8 s to menu, so the realistic lab range is **≈ 7.4–9.1 s**, with the first scene pass (shader compilation/warm-up) accounting for 4.2–4.6 s, procedural textures 2.0–2.2 s and track generation ≈ 1.0 s. This boot cost is the main performance limitation of the build. Stage marks are available only under `?debug=1`.

### 8.2 Render load and frame rate by preset (`sr-perf.mjs`, 1440×900, DSF 1, menu scene)

Scene composition: **601 meshes**, of which **6 are instanced meshes covering 3,158 instances**, **372,594 triangles**, **287 shadow casters**, **85 materials**; renderer memory at rest: 126 geometries, 32 textures, 45 shader programs at High before the lake reflection variants compile.

| Preset (tier) | Draw calls* | Triangles* | Avg FPS | Frame p50 | Frame p95 | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| High (2) | 161 | 352,595 | 40.4 | 24.9 ms | 41.4 ms | full post chain, 2048 shadows |
| High, motion blur off | — | — | 40.8 | 25.0 ms | 33.7 ms | blur cost is within noise in this sample |
| Medium (1) | 299 | 505,431 | 46.4 | 21.1 ms | 33.5 ms | 1024 shadow map, 1.5 pixel-ratio cap |
| Low (0) | 176 | 207,213 | 61.7 | 16.6 ms | 25.2 ms | no shadows/post, 1.0 pixel-ratio cap |
| High again (2) | — | — | 39.2 | — | — | restored after cycling |

\* Draw-call and triangle samples are one-shot `renderer.info` readings taken immediately after each preset is applied. Switching presets dirties the shadow rig and forces a shadow-map refresh inside the sampled frame, so the Medium sample in particular includes an extra shadow pass; these counts are not a like-for-like comparison. The preset labels, post-processing, shadow sizes and pixel-ratio caps are verified in code and by the pixel dimensions of the framebuffer.

The `fpsTier2NoShadow` sample in this run hit a one-off stall window (2.7 FPS average, p95 frame 2,141.9 ms) and is treated as an outlier, not used as evidence. In an earlier run of the same script before the final material tweaks, High measured 35.4 FPS, Medium 40.7, Low 47.6, and High without motion blur 38.2 — consistent with the table within the machine's variance.

### 8.3 Lake reflection diagnostic

A dedicated run (`sr-diag.mjs`) probing the frozen-lake planar reflection reported `reflectionActive: true` near the lake (track fraction ≈ 0.80, 63 km/h, surface ice) and `reflectionActive: false` when the camera was away from the lake and not facing it. Entering the reflection-enabled view compiled two additional shader programs (45 → 47) and the first reflection render took 645 ms (shader/RT setup), with subsequent reflection updates around 8 ms in that sample. The reflection pass is therefore confirmed to toggle correctly and is limited to Medium/High when the lake is in view.

### 8.4 Adaptive quality (`sr-adaptive2.mjs`)

Setup: Auto preset, new profile (auto suggests High, tier 2), viewport 1600×900 at device pixel ratio 2 (canvas 3200×1800) to put the integrated GPU under sustained heavy load, 8× CDP CPU throttling applied once driving started, Free Drive with autopilot.

| Step | Observed |
| --- | --- |
| Start | `tier 2`, `autoTier 2`, canvas 3200×1800, quality `auto` |
| First adaptive drop | `tier 1`, canvas 2400×1350 (High → Medium), 48.9 s after measurement started (shortly after driving began under throttling); the sampling windows run on throttled rAF/timers, so wall-clock time is much longer than the nominal 2.5 s grace + two 2 s windows |
| Second adaptive drop | `tier 0`, canvas 1600×900 (Medium → Low); the page-side watcher logged it 64.9 s after the first drop in page time, under the same 8× throttling |
| Manual High | `tier 2`, `quality: "high"`, hint `High locked manually. Auto would pick High on this device.`, shadows `true`, canvas 3200×1800 |
| Back to Auto | `tier 2`, `quality: "auto"`, hint `Auto: High chosen for this device.` |
| Console errors/warnings | none |

The tier and canvas-buffer transitions and the manual-lock behaviour are verified. The step-down toast copy (`Graphics lowered to … to keep the rally smooth.`) is raised by the same code path; in the throttled run the shared toast node still held the Free Drive message when sampled, so the runtime assertion covers the tier changes rather than the toast text. A separate run at 1280×720 with 14× CPU throttling but no extra GPU load did **not** drop within its first 45 s because frame rate stayed above the 36 FPS threshold — confirming that Auto reacts to measured frame rate, not to CPU throttling by itself.

### 8.5 Software-rendering fallback (SwiftShader, 1024×640, DSF 1)

`sr-soft.mjs` launched Chrome with SwiftShader (ANGLE Vulkan):

- Boot to menu took **16.5 s**; Auto correctly chose **Low** (`autoTier 0`, hint `Auto: Low chosen for this device.`), canvas 1024×640, Start enabled.
- Clicking Start, skipping the countdown and enabling autopilot reached the `driving` state, but only **0.15 s** of race time advanced in 2.5 s of wall-clock time (3 km/h) — roughly one to three frames per second. Software rendering is a functional, non-crashing fallback, not a playable frame rate.
- Only four SwiftShader driver performance warnings (`GPU stall due to ReadPixels`) were logged; there were no JavaScript errors or page errors.

---

## 9. Lighthouse results

Runs: Lighthouse 12.8.2, `--only-categories=performance,accessibility,best-practices,seo`, desktop preset for desktop rows and Lighthouse's default mobile emulation for mobile rows, against the local static server. The Snow Rally game-mobile row is the **post-CSS-fix rerun**; all other rows are from the main batch on the same day.

| Route | Form | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS | Speed Index | Transfer size |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | desktop | 63 | 100 | 100 | 100 | 0.5 s | 0.7 s | 2,090 ms | 0 | 2.6 s | 433 KiB |
| `/` | mobile | 86 | 100 | 100 | 100 | 1.9 s | 3.4 s | 210 ms | 0 | 2.9 s | 423 KiB |
| `/explore.html` | desktop | 70 | 100 | 100 | 100 | 0.5 s | 0.7 s | 1,100 ms | 0 | 1.4 s | 428 KiB |
| `/explore.html` | mobile | 55 | 100 | 100 | 100 | 2.0 s | 3.4 s | 4,540 ms | 0 | 6.1 s | 428 KiB |
| `/categories.html` | desktop | 72 | 100 | 100 | 100 | 0.5 s | 0.6 s | 730 ms | 0 | 1.5 s | 393 KiB |
| `/updates.html` | desktop | 79 | 100 | 100 | 100 | 0.5 s | 0.6 s | 480 ms | 0 | 1.0 s | 312 KiB |
| `/Games/snow-rally/` | desktop | 64 | 100 | 100 | 100 | 0.3 s | 0.7 s | 2,910 ms | 0 | 2.5 s | 403 KiB |
| `/Games/snow-rally/` | mobile | 59 | 100 | 100 | 100 | 1.5 s | 3.0 s | 8,880 ms | 0 | 5.8 s | 341 KiB |
| `/Games/snow-rally/game.html` | desktop | 54 | 100 | 100 | 100 | 0.9 s | 1.5 s | 12,370 ms | 0 | 9.6 s | 1,232 KiB |
| `/Games/snow-rally/game.html` | mobile | 27 | 100 | 100 | 100 | 4.7 s | 8.1 s | 14,250 ms | 0.001 | 11.2 s | 1,233 KiB |

Notes:

- **Mobile game before the CSS fix:** best-practices was **96**, failing `font-size` with `51.24% legible text` (16 selectors below 12 px). In that pre-fix run TBT was 23,720 ms and Speed Index 20.9 s; the post-fix rerun above shows best-practices 100 and lower TBT/SI. The large swing in TBT between the two runs (23.7 s vs 14.3 s) on the same page and machine shows how sensitive the throttled lab is; the performance score stayed at 27 in both.
- **`game.html` is heavy by design** (Three.js r170, procedural texture generation, geometry/prop construction, shader compilation and an animated 3D scene at boot). The game takes roughly 7–9 s to interactive even without Lighthouse throttling (§8.1), so under Lighthouse's 4× CPU slowdown and simulated slow network its TBT/Speed Index/LCP scores are low. The game is a full-screen WebGL experience behind a boot screen, not a content page; those Lighthouse scores are reported as measured and should not be read as field Core Web Vitals.
- **Shared animated pages:** the platform pages and the Snow Rally landing page show strong accessibility/SEO/best-practices scores and good FCP/LCP, while TBT in the lab is dominated by continuous CSS/canvas animation work (`Unattributable`/`Other` in `mainthread-work-breakdown`). The same pattern was present on the pre-existing landing pages. In this batch desktop `/` scored lower than mobile `/` (63 vs 86) while `/explore.html` was the reverse (70 desktop vs 55 mobile); the earlier portal audit of a previous build recorded 98 desktop / 92 mobile on Home, so absolute TBT numbers here are environment-sensitive and should not be read as a Snow Rally regression.
- **Unused JavaScript / unminified assets:** the audits note unused bytes in the vendored Three.js module (the full module is loaded for the game) and unminified shared CSS/JS; these are structural properties of the no-build static site and were not changed for Snow Rally.
- Lighthouse JSON outputs and the summary file live in the local QA folder (`snow-*.json`, `snow-summary.json`, `snowfix-*.json`).

---

## 10. Known limitations and unverified items

1. **No physical devices.** All mobile, touch and landscape results come from Playwright/Lighthouse emulation in headless Chrome 159. There was no session on a real Android phone, iPhone, tablet, Safari or Firefox. Touch ergonomics, thermal throttling, speaker audio and cellular loading remain unverified.
2. **One GPU and one software renderer.** Performance figures are from a single Intel Iris Xe laptop under headless Chrome, plus SwiftShader. No discrete GPU, high-refresh display or other browser engine was measured.
3. **Boot cost.** 7.4–9.1 s to the interactive menu on the test laptop (first scene pass ≈ 4.2–4.6 s). This is the weakest number in the build; it is visible in the Lighthouse game scores.
4. **Landscape menu typography.** At widths above 720 px in landscape, the start card uses compact desktop-scale labels (9.6–11 px, 30 px segmented buttons). The card scrolls and remains usable, but portrait is the target reading orientation for the mobile menu.
5. **Adaptive toast.** Tier drops and buffer resizes were verified; the exact toast text mid-display was not captured in the throttled run (the shared toast node still held an earlier message when sampled).
6. **Audio.** The synthesizer starts, runs and mutes without console errors, but the report does not judge audio quality by ear and no physical speaker test was performed.
7. **Autopilot lap.** The 123.18 s clean lap used the debug-only autopilot test aid; human difficulty, fun and balance were not measured in a player study.
8. **Deployment.** The report was produced against a local static server. The final commit's production deployment (Vercel) was not opened or audited after push.
9. **Screen reader.** Lighthouse accessibility scored 100 and semantics/focus handling were verified programmatically, but no NVDA/VoiceOver run was recorded.

---

## 11. Assets and licence statement

- Every in-game visual, texture, model, track, particle effect and sound is generated in code by the project for Snow Rally; no third-party models, textures, HDRIs, sample packs, music or audio files were downloaded or ripped, and Snow Rally introduces no fonts of its own beyond the self-hosted portal fonts.
- Third-party/shared components are the vendored **Three.js r170** (MIT, © 2010–2024 Three.js Authors, unmodified) in `Games/_shared/vendor/three.module.min.js`; the **Bricolage Grotesque** and **Inter** variable fonts (SIL Open Font License 1.1, self-hosted, unmodified) under `assets/fonts/`; and the portal's own brand mark and shared helpers.
- Web-ready original artwork added with Snow Rally: `assets/games/snow-rally/logo.svg` (340×84, hand-authored), `thumb.webp` (800×500, 34,952 B) and `og.jpg` (1200×630, 99,297 B), both captured from the running game and cropped/resized. Full-resolution source captures and QA screenshots are not committed.
- Full creator/source/licence/modification details are in [`Games/snow-rally/ASSET-CREDITS.md`](Games/snow-rally/ASSET-CREDITS.md). The repository itself has no standalone `LICENSE` file; code is published on GitHub for reference.

---

## 12. Reproducing the checks

With the repository served at the site root (any static server, e.g. `python -m http.server 8000` from the repo folder):

1. Open `/Games/snow-rally/game.html` for the game and `/Games/snow-rally/` for the landing page.
2. Append `?debug=1` to `game.html` to expose `window.__snowRallyDebug` for scripted checks; the flag is off by default.
3. The QA scripts described above are Playwright-core and Lighthouse scripts kept in the local test folder outside the repository; they drive the installed Chrome and write their JSON/screenshot artifacts to that folder.
