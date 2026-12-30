# Snow Rally — Asset Credits

Snow Rally contains **no third-party models, textures, HDRIs, sound files, music or fonts of its own**. Every visual and aural element of the game is generated in code at load time or drawn procedurally, and all of it was created for Arcade Games Portal by Muhammad Hamza.

## Original work created for this project

| Asset | Where it lives | Creator | License / attribution | Modifications |
| --- | --- | --- | --- | --- |
| Game source (track, vehicle dynamics, world, renderer, props, particles, synthesizer, UI logic) | `Games/snow-rally/*.js` | Muhammad Hamza (original code) | Original project source; no standalone license file is included in this repository — source is published on GitHub for reference | — |
| Alpine circuit design, 2.02 km layout, 8 checkpoint gates, surface zones and frozen-lake geometry | `Games/snow-rally/track.js`, `world.js`, `props.js` | Muhammad Hamza | Original project work | — |
| Rally hatchback model (body shell, livery, roundels, wheels, lamps, spoiler, snow caps) | `Games/snow-rally/car.js` | Muhammad Hamza | Original project work | Built from Three.js primitives at runtime; no imported mesh |
| Procedural snow, snowbank, ice, road, timber, bark, rock, glass and window textures | `Games/snow-rally/textures.js`, `car.js`, `props.js` | Muhammad Hamza | Original project work | Generated on HTML canvases at runtime; seeded noise, no downloaded images |
| Environment/sky, planar lake reflection, post-processing grade, headlight beams | `Games/snow-rally/world.js` | Muhammad Hamza | Original project work | Custom GLSL and Three.js scene code written for Snow Rally |
| Particle effects (falling snow, wind streaks, tyre spray, drift, brake, impacts) | `Games/snow-rally/particles.js` | Muhammad Hamza | Original project work | Pooled `THREE.Points` systems |
| Audio (engine, brake, tyre/snow hiss, drift, collisions, wind, storm, countdown, UI cues) | `Games/snow-rally/audio.js` | Muhammad Hamza | Original project work | Synthesized live with Web Audio oscillators, buffers and filters; no samples |
| HUD, menus, touch controls, icons | `Games/snow-rally/game.html`, `game.css`, `game.js` | Muhammad Hamza | Original project work | Inline SVG icons drawn for this game |
| Wordmark logo | `assets/games/snow-rally/logo.svg` | Muhammad Hamza | Original project work | Hand-authored SVG |
| Thumbnail and social card | `assets/games/snow-rally/thumb.webp`, `assets/games/snow-rally/og.jpg` | Muhammad Hamza | Original project work | Captured from the running game, then resized/cropped to 800×500 and 1200×630 |

## Shared project resources used by Snow Rally

| Resource | Location | Source URL | License / attribution | Modifications |
| --- | --- | --- | --- | --- |
| Three.js r170 (WebGL renderer, shader chunks, PMREM environment tools) | `Games/_shared/vendor/three.module.min.js` | <https://threejs.org/> · <https://github.com/mrdoob/three.js> | MIT License, © 2010–2024 Three.js Authors | Unmodified vendored minified module; loaded via relative ES module import |
| Bricolage Grotesque (variable, Latin) | `assets/fonts/bricolage-grotesque-latin-var.woff2` | <https://fonts.google.com/specimen/Bricolage+Grotesque> | SIL Open Font License 1.1 | Self-hosted WOFF2 subset, unmodified |
| Inter (variable, Latin) | `assets/fonts/inter-latin-var.woff2` | <https://fonts.google.com/specimen/Inter> | SIL Open Font License 1.1 | Self-hosted WOFF2 subset, unmodified |
| Arcade Games Portal brand mark | `assets/brand/logo-mark.svg` | This repository | Original project work by Muhammad Hamza | Used in the in-game top bar |
| Shared arcade helpers (theme, storage validation, formatting, toasts) | `Games/_shared/arcade-game.js` | This repository | Original project work | Reused unchanged where possible; Snow Rally-specific formatting added |

## Explicitly not used

- No car models, track meshes, textures, skyboxes/HDRI panoramas, sprite packs, fonts or audio files were downloaded, ripped or adapted from other games or commercial libraries.
- No remote images, scripts, fonts, analytics or CDNs are requested at runtime. Everything is served from the repository origin.
- No AI image or voice generators were used for in-game assets; artwork and audio are deterministic code output.

## Asset inventory notes

- Source archives (PSD, high-resolution PNG captures, audio projects) are not committed. Only the three web-ready files under `assets/games/snow-rally/` (`logo.svg`, `thumb.webp`, `og.jpg`) are part of the site.
- Full-resolution QA screenshots live outside the repository in the local test folder and are intentionally not committed.
