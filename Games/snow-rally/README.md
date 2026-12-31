# Snow Rally

Snow Rally is the sixth cabinet in Arcade Games Portal: a 3D winter rally game built with Three.js r170 and vanilla ES modules, served as static files with no build step and no runtime dependencies beyond the vendored Three.js module.

Drive a rally hatchback around one hand-authored **2.02 km alpine circuit** that climbs roughly 50 metres from a timber village on tarmac, crosses a **260 m frozen lake** and returns through pine forest, rock faces and hairpins. Eight checkpoint gates split the lap; five road surfaces plus deep snow each change grip, traction, braking, drag and spray.

- **Play:** `Games/snow-rally/game.html`
- **Overview (landing page):** `Games/snow-rally/index.html`
- **Assets and credits:** [`ASSET-CREDITS.md`](ASSET-CREDITS.md)
- **Project-wide QA evidence:** [`../../SNOW-RALLY-TEST-REPORT.md`](../../SNOW-RALLY-TEST-REPORT.md)

---

## Modes

| Mode | Rules | Local record |
| --- | --- | --- |
| **Time Trial** | 3-2-1-GO countdown, one timed lap, eight gates. A missed gate adds **+3 s**. Finish past the gantry to set a time. | Best lap time — `arcade-best-time-snow-rally` |
| **Checkpoint Rally** | Starts on a **30 s** clock (countdown). A clean gate adds **+14 s** up to a **45 s** cap; a missed gate adds **+10 s** penalty and gives no clock bonus. The clock reaching zero ends the run as **DNF**. | Best **clean** run (all 8 gates) — `arcade-best-rally-snow-rally` |
| **Free Drive** | No clock and no countdown. Gates are tracked, laps roll over with a lap-complete message, and you can end the run from the pause menu for a distance summary. | None (untimed) |

What counts as a clean gate: when the car crosses the gate plane, its lateral offset from the gate centre must be within the middle **3.1 m** of the road. Otherwise the gate is missed with the mode's penalty. The HUD gate pips update to clean, missed or pending.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Throttle | `W` or `↑` | Go pad (right) |
| Brake / reverse | `S` or `↓` (brakes first, reverses when nearly stopped) | Brake pad (right) |
| Steer | `A` / `D` or `←` / `→` | Left / Right pads (left side) |
| Handbrake | `Space` | Handbrake pad (right) |
| Camera view | `C` — cycles Chase → Wide → Bonnet | Settings → Camera view |
| Recover to racing line | `R` | Pause menu / settings |
| Pause / resume | `Esc` or `P` | Top-bar pause button |
| Mute | `M` | Top-bar sound button |
| Confirm / run again | `Enter` on the results card (or buttons) | Tap buttons |

Touch pads use pointer capture and multi-touch; the page does not scroll while driving. In portrait, a rotate hint suggests landscape for the widest view. On blur or a hidden tab while driving or counting down, the run pauses automatically.

## Surfaces

Grip values come from `SURFACES` in `physics.js`; weather scales the effective grip, and evening makes the car slightly more slide-prone.

| Surface | Grip | Yaw grip | Traction | Brake | Character |
| --- | --- | --- | --- | --- | --- |
| Asphalt | 9.5 | 1.00 | 1.00 | 1.00 | Village start, full bite |
| Compacted snow | 6.6 | 0.80 | 0.93 | 0.82 | Predictable main road |
| Fresh snow | 5.2 | 0.64 | 0.76 | 0.64 | Slower, wider lines |
| Ice | 1.35 | 0.38 | 0.44 | 0.34 | Frozen lake and glare patches — plan every input early |
| Slush | 4.3 | 0.58 | 0.74 | 0.66 | Draggy and vague near the melt line |
| Deep snow | 4.6 | 0.50 | 0.58 | 0.60 | Off-road verge; heavy drag and spray |

Snowbanks and rock boundaries bounce the car back, scrub speed and trigger pooled impact snow, camera shake, a thud and haptic feedback.

## Handling model

`physics.js` is a compact arcade-sim rally model stepped at a fixed **120 Hz** (`1/120 s` accumulator, capped at 12 steps per frame):

- Bicycle steering core capped by available lateral grip; steering lock tightens with speed.
- World-space velocity vector carries slide and drift; lateral grip pulls the velocity back toward the car's nose.
- Per-surface grip, yaw grip, traction, braking, drag and rolling resistance.
- Throttle/brake/reverse logic, handbrake that cuts rear grip and yaws the car for controlled oversteer, counter-steer stability, speed-sensitive downforce-free drag.
- Suspension travel, body roll/pitch/accelerations, wheel spin/steer animation, snow accumulation on body panels and light units.
- Track progress by nearest-sample search with unwrapped distance; collisions with the snowbank boundary; `reset()` / recover to the racing line.

The debug-only autopilot (`?debug=1`) is a test aid, not part of the shipped controls.

## World and rendering

| System | Implementation |
| --- | --- |
| Track | `track.js` builds a closed Catmull-Rom spline through hand-placed control points, 2020 samples at ~1 m spacing (`L = 2019.76 m`), with elevation, banking, surface zones, gate frames and lake extents. |
| Terrain | Heightfield mesh around the road corridor with valley, lake basin, cliffs and mountain rim; procedural mountain silhouettes in the distance. |
| Road | Ribbon mesh split into contiguous surface zones (asphalt, compacted snow, fresh snow, ice, slush) with a crowned cross-section and blended edges. |
| Lake | 260 m frozen-lake sheet with a custom planar reflection render (half-float target, mirrored camera, oblique near plane so the reflection pass needs no clipping-plane shader variants), cracked-ice albedo/normal/roughness maps, fresnel-style blend and fog fallback. Reflection pass runs only on Medium/High when the camera is near the lake and facing it. |
| Snow materials | Canvas-generated albedo/normal/roughness texture sets: multi-scale fbm snow, bank, cracked ice and five 192×384 road strips; vertex colours, triplanar-like UV spans and snow-sub-surface tinting in the standard material response. |
| Props | Gantry with "SNOW RALLY" sign and start lights, eight checkpoint arches with state lights, timber barns and sheds, fence rails, snow poles, bunting, pine forest, snow-dusted rocks, log stacks, signage and barriers; repeated geometry is instanced or merged by material. |
| Sky and environment | Gradient evening/blue-hour sky dome, fog matched to horizon, PMREM environment map generated once from a procedural sky scene for PBR reflections. |
| Lighting | Hemisphere + directional sun with soft shadow map (2048 on High, 1024 on Medium, off on Low) that only re-renders when its focus rig moves; speed-dependent headlight spot (shared) with twin additive volumetric-style cones and lens glows at dusk/heavy snow; gate lamps. |
| Particles | Pooled `THREE.Points` buffers for falling snow, wind-blown streaks, rooster-tail / wheel spray, drift puffs, brake dust, impact bursts and snowbank plumes; density scales with the particles setting. |
| Post | Custom post chain on Medium/High: restrained speed-edge motion blur, vignette, subtle chromatic fringe, film grain and cinematic colour grade; low tier renders directly. |
| Weather | Clear, light and heavy snow presets with smoothed snow density, cloud cover, fog near/far, wind, sun/hemisphere multipliers and a grip multiplier (heavy snow is slick but never unplayable). |
| Time of day | Start light is Daylight or Dusk; evening value rises gradually while driving toward a warmer/darker dusk, and resets in the menu. |

## Camera, HUD and menus

- **Chase**, **Wide** and **Bonnet** views with look-ahead, speed-based FOV, smoothed position/yaw, mild slide/speed shake, and orbit cameras for the menu and results.
- Camera sensitivity slider (0.40×–2.00×), applied to camera follow rates.
- HUD: timer (Time or Drive time), rally clock card in Checkpoint Rally, 8 gate pips, mode/weather/surface chips, speed and gear, surface grip bar, optional FPS counter, event feed, countdown and toast.
- Screens: start/menu card with three mode cards, weather segments, start light and personal bests; pause card; settings dialog; results card with score, stats, new-record tag, share fallback, run again / change mode; boot screen with staged status text; script-less notice.
- Settings: Graphics preset Auto/Low/Medium/High, Snow particles Low/Medium/High, Soft shadows, Motion blur, Camera view, Camera sensitivity, Master volume, Touch vibration, Show frame rate, Reset defaults, Controls reference. Everything applies immediately and persists.

## Graphics presets and adaptive quality

| Preset | Tier | Pixel-ratio cap | Shadows | Post / motion blur | Reflection | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Low | 0 | 1.0 | Off | Direct render, no blur | Off | Fewest props/particles |
| Medium | 1 | 1.5 | 1024 map | Full post chain | 0.34 scale | Balanced |
| High | 2 | 2.0 | 2048 map | Full post chain | 0.50 scale | Denser props and particle pools |

- `Auto` suggests a tier from the device: software renderers → Low; coarse-pointer/mobile rules → Medium; desktop cores ≤ 4 → Medium; otherwise High. Auto uses the lower of the suggested tier and the adaptive tier.
- In Auto only, if two consecutive 2-second windows average under 36 FPS (after a grace period), the tier drops one step with a toast. Choosing Low, Medium or High manually locks that tier.
- All render-target sizes, shadow maps and pixel ratio are refreshed on resize and quality change; resources are disposed on `pagehide`.

## Audio

`audio.js` is a purpose-built Web Audio synthesizer with no sample files:

- Engine note and harmonics driven by speed/gear/throttle load, plus idle.
- Tyre/snow hiss and drift noise filtered by surface, slip and speed.
- Brake squeal, handbrake slide, wind and storm beds follow weather/wind and speed.
- Checkpoint chimes, missed-gate buzzer, penalty warning tick, countdown beeps, finish fanfare, impact thuds, menu clicks and UI cues.
- Unlocked on the first user gesture to respect autoplay policies; master volume from settings; mute persisted; everything degrades silently if Web Audio is unavailable or blocked.

## Keyboard, touch and accessibility details

- Focus is moved into dialogs; `inert` and `aria-hidden` are kept in sync with open overlays; `Escape` closes settings or pauses/resumes.
- Touch controls are hidden from assistive tech (`aria-hidden="true"`) and only displayed during driving/countdown on coarse pointers.
- Dynamic strings are inserted with `textContent`; the only HTML built from data uses fixed templates. The page runs under the portal's strict CSP (no inline scripts or style attributes).
- `prefers-reduced-motion` trims transitions and the boot bar animation.

## Local storage

| Key | Contents / validation |
| --- | --- |
| `arcade-snow-settings-v1` | JSON object. Each field is validated against fixed allow-lists or clamped: `quality` auto/low/medium/high, `particles` low/medium/high, `camera` chase/far/bonnet, `shadows`/`motionBlur`/`vibrate`/`fps` booleans, `sensitivity` 40–200 in steps of 5, `volume` 0–100, `weather` clear/light/heavy, `tod` day/dusk, `mode` trial/rally/free. Invalid or unreadable data falls back to defaults. |
| `arcade-muted-snow-rally` | `'1'` or `'0'`; falls back to the shared `arcade-muted` key on first play. |
| `arcade-best-time-snow-rally` | Best Time Trial final time in seconds (finite, positive). |
| `arcade-best-rally-snow-rally` | Best clean Checkpoint Rally final time in seconds. |
| `arcade-play-stats` | Validated JSON map of known game ids to run counts, max 999,999; increments `snow-rally` when a run starts. |
| `arcade-theme` | Shared portal theme (`dark` / `light`), toggled from the game top bar. |

All storage access is wrapped in `try/catch`; blocked or corrupted storage never blocks play.

## Module map

| File | Responsibility |
| --- | --- |
| `game.html` | Semantic shell, overlays, HUD, dialogs, touch pads, boot/no-script fallbacks |
| `game.css` | Custom Snow Rally visual system, responsive/landscape/touch layout, reduced-motion rules |
| `game.js` | Boot sequence, state machine, input, camera, modes, gate logic, HUD, settings, results, share, debug hooks |
| `track.js` | Hand-authored circuit spline, samples, surfaces, gates, lake bounds, nearest-point helpers |
| `physics.js` | Vehicle dynamics, surface table, fixed-step integration, collisions, progress |
| `world.js` | Renderer, scene, terrain/road/lake, sky/environment, lights, modules, reflection, post-processing, resize/dispose |
| `textures.js` | Procedural snow, bank, ice and road texture sets |
| `props.js` | Gantry, gates, cabins, fences, pines, rocks, bunting, signs, instancing/merging, gate light states |
| `car.js` | Original rally hatchback model, livery, wheels, lamps, snow caps, suspension/steer/wheel animation |
| `particles.js` | Pooled snow, wind, spray, drift, brake and impact particle systems |
| `audio.js` | Synthesized Web Audio engine, tyres, wind, storm, impacts and UI sounds |

## Running and testing

Serve the repository root with any static server (for example `python -m http.server 8000`) and open `/Games/snow-rally/game.html`.

- Add `?debug=1` to enable `window.__snowRallyDebug` (automated QA only): state/race/vehicle/world/audio access plus `startRun`, `goToMenu`, `resolveGate`, `autopilot`, `timeScale`, `skipCountdown` and `endRun`.
- Without `?debug=1` the debug object is not created.
- Boot timings, gate logs and render pass timings are logged to the console only in debug mode.

## Known limitations (measured, not hidden)

- **First load is the main performance cost.** In headless Chrome on the test machine's integrated GPU, boot to interactive menu measured **roughly 7–9 seconds** in the final runs (8.3–9.1 s; earlier runs 7.4–7.8 s). The first render pass accounts for about **4.2–4.6 s** of that, dominated by scene shader compilation/warm-up; procedural textures take **2.0–2.2 s** and track generation about **1.0 s**. This is a local lab measurement, not a field guarantee; slower devices will take longer and software rendering slower still (SwiftShader booted in 16.5 s and ran at only a few frames per second).
- In the same headless configuration the menu ran around **35–41 FPS at 1440×900 High**, about **46 FPS on Medium** and **48–62 FPS on Low** (final runs; earlier runs were in the same band), with occasional ~90 ms frames. Chrome throttles `requestAnimationFrame` and shares CPU/GPU with the OS, so these are automated lab numbers, not physical-phone FPS claims.
- The scene compiles **45 shader programs** on High at boot (47 once the lake reflection variants compile); toggling presets or shadows compiles further variants at runtime. The reflection pass is intentionally limited to Medium/High and only renders when the lake is in view.
- Audio is synthesized; without a user gesture Web Audio stays suspended by browser policy.
- The original car is intentionally low-poly/stylised; it is not a licensed or photoreal model.
- Testing was done in headless Chrome (GPU-backed ANGLE D3D11 and SwiftShader software) with emulated touch/device profiles; no physical phone or Safari/Firefox device testing was performed for this build.
