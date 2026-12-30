# Arcade Games Portal — Marketing and Quality Report

**Prepared:** 24 December 2026 · **Social graphics added:** 25 December 2026
**Product:** Arcade Games Portal — <https://arcade-game-hub-coral.vercel.app/>
**Repository:** <https://github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub>
**Related documents:** [`AUDIT-REPORT.md`](AUDIT-REPORT.md) · [`POST-FIX-AUDIT.md`](POST-FIX-AUDIT.md) · [`CHANGELOG.md`](CHANGELOG.md)

**Publishing status:** nothing in this package was uploaded, posted or scheduled. The repository changes made during the audit and film work were committed by the repository owner as `34dafad` ("Update Arcade Games Portal", 24 December 2026, 12:29 +05:00) after the films were delivered; local `main` and the tracked `origin/main` are level at that commit. The only uncommitted change on the working tree is this report's 25 December social-graphics update.

---

## 1. Deliverables

Everything requested is in `C:\Users\hamzz\OneDrive\Desktop\social\` (the existing folder; nothing unrelated was present or modified).

| # | Deliverable | Path on disk | Status | Size |
| --- | --- | --- | --- | --- |
| 1 | LinkedIn post copy | `social\linkedin.txt` | **PASS** | 2,540 bytes — 2,490 characters, 383 words, 9 hashtags |
| 2 | 9:16 vertical ad | `social\9x16\advertisement.mp4` | **PASS** | 21,822,395 bytes (20.8 MiB), 56.0 s |
| 3 | 9:16 metadata | `social\9x16\metadata.txt` | **PASS** | 2,846 bytes |
| 4 | 16:9 landscape ad | `social\16x9\advertisement.mp4` | **PASS** | 97,317,654 bytes (92.8 MiB), 160.0 s |
| 5 | 16:9 metadata | `social\16x9\metadata.txt` | **PASS** | 3,260 bytes |
| 6 | Exact-name archive | `social\advertisements.zip` | **PASS** *(see §9 status note)* | 119,143,753 bytes (113.6 MiB) — exact `9:16/` and `16:9/` entry names |
| 7 | 16:9 video thumbnail | `social\thumbnail-16x9.png` | **PASS** | 482,343 bytes (0.46 MiB), 1280×720 PNG |
| 8 | Carousel slide 1 — cover | `social\linkedin-carousel\slide-01.png` | **PASS** | 696,789 bytes (0.66 MiB), 1080×1350 PNG |
| 9 | Carousel slide 2 — the five games | `social\linkedin-carousel\slide-02.png` | **PASS** | 374,066 bytes (0.36 MiB), 1080×1350 PNG |
| 10 | Carousel slide 3 — under the hood | `social\linkedin-carousel\slide-03.png` | **PASS** | 443,451 bytes (0.42 MiB), 1080×1350 PNG |
| 11 | Carousel slide 4 — CTA / final card | `social\linkedin-carousel\slide-04.png` | **PASS** | 257,472 bytes (0.25 MiB), 1080×1350 PNG |

SHA-256 checksums and archive verification are in §9. The five social graphics are loose PNG files; `advertisements.zip` holds the two films and their metadata only and was not rebuilt to include them.

**Windows folder-name limitation.** NTFS does not allow `:` in a folder name, so `social\9:16\` and `social\16:9\` cannot exist on this machine. On disk the films live in `social\9x16\` and `social\16x9\`. `social\advertisements.zip` carries the same four files under the exact paths `9:16/advertisement.mp4`, `9:16/metadata.txt`, `16:9/advertisement.mp4` and `16:9/metadata.txt` (verified entry list and SHA-256 match, §9). Each metadata file also records this folder note.

### LinkedIn post (`social\linkedin.txt`)

- 2,490 characters (inside LinkedIn's 3,000-character limit), 383 words, emoji and bullet structure, 9 hashtags: `#WebDevelopment #ThreeJS #JavaScript #GameDev #Frontend #CreativeCoding #HTML5Games #WebGL #IndieGameDev`.
- Opens with the build story, names **all five games** with their genre and verified mechanics/run structure, lists verified technical details, and ends with the live URL, the GitHub URL and a question CTA.
- No user numbers, download counts, ratings, awards, revenue or performance claims. Every statement traces to the repository or QA evidence (§6).
- Says "Source on GitHub", not "open source": the repository has no `LICENSE` file (audit finding F8).

### Social graphics (added 25 December 2026)

One 1280×720 thumbnail for the 16:9 film and four 1080×1350 (4:5) carousel slides for the LinkedIn post. They are composited by `video\build\make_social_gfx.py` from genuine 1920×1080 frames captured from the live site (`video\cfr\d-*.mp4`, extracted to `video\build\cand\` and copied to `video\build\assets\`), using the same brand mark (`video\assets\icon-512.png`), the same two self-hosted typefaces (Bricolage Grotesque, Inter), the same colour tokens and the same pill/gradient styling as the site and the two films. No stock art, mock-ups, AI imagery or invented UI is used.

| File | Size | What it shows | Genuine frames used |
| --- | --- | --- | --- |
| `thumbnail-16x9.png` | 1280×720 | Brand lockup; "5 ORIGINAL 3D GAMES"; eyebrow "FREE IN YOUR BROWSER"; headline "Five 3D worlds. One local arcade."; sub "Five original Three.js games, free in your browser. No installs. No accounts."; "PLAY FREE AT" + live URL; one large gameplay card (pill "LIVE GAMEPLAY · NEON RUSH", "01 / 05") above four labelled game tiles | Hero: Neon Rush 8.5 s. Tiles: Skybound 3.0 s, Cyber Maze 3.0 s, Asteroid Escape 3.0 s, Gravity Shift 10.0 s |
| `linkedin-carousel\slide-01.png` | 1080×1350 | "01 / 04" cover. Eyebrow "BROWSER ARCADE · FIVE ORIGINAL GAMES"; headline "Five 3D worlds. One local arcade."; sub as above; large Neon Rush gameplay card in front of two tilted side cards; five game-name chips; footer URL + "Swipe →" | Front: Neon Rush 8.5 s. Tilted sides: Skybound 3.0 s, Cyber Maze 3.0 s |
| `linkedin-carousel\slide-02.png` | 1080×1350 | "02 / 04" — "THE COLLECTION": "Five genres. Five worlds." and "Real landing pages, full-screen play and one clear goal for every game." Five rows numbered 01–05 with gameplay thumbnail, game name, genre label, hook line and verified run structure | 01 Neon Rush 11.5 s · 02 Skybound 3.0 s · 03 Cyber Maze 3.0 s · 04 Asteroid Escape 3.0 s · 05 Gravity Shift 10.0 s |
| `linkedin-carousel\slide-03.png` | 1080×1350 | "03 / 04" — "UNDER THE HOOD": "Small stack. Serious craft." and "A hand-written static site with real pages and local-only progress." A genuine Explore capture with a caption pill "SEARCH “neon” · 2 OF 5 MATCH", then three feature cards: 01 Zero-build static — "Plain HTML, CSS, JS · Three.js r170 vendored"; 02 Local-only data — "Scores and theme stay in localStorage · no accounts"; 03 Keys + touch — "Keys or on-screen controls · pause, resume, mute" | Explore 18.0 s (search field shows "neon", result counter reads "2 games of 5 match your filters", Neon Rush and Cyber Maze cards visible) |
| `linkedin-carousel\slide-04.png` | 1080×1350 | "04 / 04" CTA card: brand mark, "ARCADE GAMES PORTAL", tagline, "Pick a cabinet. Press play.", "Five original Three.js games, free in your browser.", "PLAY FREE AT" + mint URL pill, four check chips (Free to play · No installs · No accounts · Keyboard + touch), five game chips, then "Source on GitHub" and the repository URL | Typographic card (same layout language as the 16:9 final frame); no capture |

- **Lineup and run facts on slide 2:** 01 Neon Rush — Racing & Running, "Outrun the city lights.", 3 sectors · 35, 40, 45 s · 02 Skybound — Platformer, "Every island is one jump further.", 3 islands · 90, 100, 110 s · 03 Cyber Maze — Puzzle & Adventure, "Find the keys. Find the door.", 3 procedural grids · 9×9 to 17×17 · 04 Asteroid Escape — Space Survival, "The field does not stop.", 3 sectors × 40 s · collect energy cells · 05 Gravity Shift — Physics & Skill, "Gravity is a suggestion.", 3 tunnels · 4 surfaces · reach the core. Category names, hooks and run structures match `Games/_shared/landing-data.js` and the two films.
- **Legibility:** thumbnail headline is 80/116 px, URL 34 px, sub-line 26 px; at a 320×180 preview the headline, URL, gameplay card and tile labels still read. Slides use 88–94 px display headlines, 26–30 px body copy and 17–22 px pill/label text, with 64 px side margins and a 19 px footer.
- **Files:** 8-bit RGB PNG, no alpha, no embedded ICC profile, saved with Pillow `optimize=True, compress_level=9`. All are far below typical upload limits (YouTube custom thumbnail < 2 MB, LinkedIn slide images < 5 MB).

---

## 2. What the films contain

### 2.1 9:16 vertical — 56.0 s, 1080×1920 (`social\9x16\advertisement.mp4`)

| Time (s) | Length | Scene | Genuine footage used | On-screen overlay copy |
| --- | ---: | --- | --- | --- |
| 0.0–2.2 | 2.2 s | Intro | Home page (`m-home-hero`, 0.0–2.2 s): real header, hero and the Neon Rush hero card; opaque top scrim fades out at y 1150–1400 to reveal the card | Kicker "ARCADE GAMES PORTAL"; "Five 3D worlds. / One local arcade."; "Five original Three.js games, playable right now"; "Free. No installs. No accounts."; chips "Free to play", "No installs", "No accounts" |
| 2.2–9.7 | 7.5 s | 01 Neon Rush | `m-neon` live gameplay with real input | Header "ARCADE GAMES PORTAL · 01 NEON RUSH", tag GAMEPLAY; "Outrun the city lights."; "Steer A / D or Left / Right · Boost Up / W · Brake Down / S · 3 sectors: 35, 40, 45 seconds" |
| 9.7–17.2 | 7.5 s | 02 Skybound | `m-sky` live gameplay — includes one genuine fall and respawn, then recovery | "02 SKYBOUND"; "Every island is one jump further."; "Run with arrows or WASD · Space jumps, Space again double-jumps · 3 islands: 90, 100, 110 seconds" |
| 17.2–24.7 | 7.5 s | 03 Cyber Maze | `m-cyber` live gameplay | "03 CYBER MAZE"; "Find the keys. Find the door."; "Move with WASD or arrows · Collect every energy key · Dodge sentinels · 3 grids: 9×9, 13×13, 17×17" |
| 24.7–32.2 | 7.5 s | 04 Asteroid Escape | `m-asteroid` live gameplay | "04 ASTEROID ESCAPE"; "The field does not stop."; "Fly with WASD or arrows · Energy cells repair hull · Graze rocks for near-miss bonus · 3 × 40-second sectors" |
| 32.2–39.7 | 7.5 s | 05 Gravity Shift | `m-gravity` live gameplay | "05 GRAVITY SHIFT"; "Gravity is a suggestion."; "D / Space / Right rotates the tunnel · A / Left rotates back · Cross gaps, dodge bars, reach the core" |
| 39.7–45.7 | 6.0 s | Explore | `m-explore`: Explore page heading, search bar, sort control, genre and difficulty filter chips, "5 games of 5 match your filters", scroll to the Neon Rush card | Header "ARCADE GAMES PORTAL", tag EXPLORE; "Find your next world."; "Search by name, genre or idea, or filter by genre and difficulty — every game opens with a full overview." |
| 45.7–51.2 | 5.5 s | Call to action | Rendered brand card; animated URL pulse rings; fades to dark at the end | Logo + "ARCADE GAMES PORTAL"; "Pick a cabinet. / Press play."; "Five original Three.js games, free in your browser."; "PLAY FREE AT" + URL pill `arcade-game-hub-coral.vercel.app`; chips "Free to play", "No installs", "No accounts", "Keyboard + touch"; "Source on GitHub" + `github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub` |
| 51.2–56.0 | 4.8 s | Final branded frame | Rendered card, 0.45 s fade-in, then static hold to the last frame | Logo, "ARCADE GAMES PORTAL", divider, "Five 3D worlds. One local arcade.", "PLAY FREE AT", URL (auto-fitted, max 950 px wide), five game chips, "Free · No installs · No accounts · Keyboard + touch", GitHub URL |

### 2.2 16:9 landscape — 160.0 s, 1920×1080 (`social\16x9\advertisement.mp4`)

| Time (s) | Length | Scene | Genuine footage used | On-screen overlay copy |
| --- | ---: | --- | --- | --- |
| 0–9 | 9.0 s | Cold open | `d-neon` (Neon Rush live from 0.0 s) full-frame, left scrim with title, then caption panel 6.1–8.78 s | "Five 3D worlds. / One local arcade."; "Five original Three.js games you can play in your browser right now."; "Free. No installs. No accounts."; panel: "Recorded in-browser, in real time." / "Every gameplay clip in this film is a real capture from the site — no mock-ups, no engine renders." (tag LIVE GAMEPLAY · NEON RUSH) |
| 9–21 | 12.0 s | Home | `d-home` from 0.15 s: hero, stats, curated cards, collection, how-it-works | "Five cabinets, one front door." / "A 3D hero, quick stats and three curated starting points open the page."; "Three good places to start." / "Then the full collection, recent updates and clear answers to common questions."; "A self-contained 3D arcade." / "The page explains the stack, the changelog and the rules before you play." |
| 21–38 | 17.0 s | 01 Neon Rush | `d-landing-neon-rush` from 1.75 s (4.5 s) then `d-neon` from 0.0 s (12.5 s) | GAME PAGE: "Read the run before you launch." / "Three sectors — 35, 40 and 45 seconds — with sector breakdowns, controls, tips and a one-tap Play button." — LIVE GAMEPLAY: "Thread the night lanes." / "Steer with A and D or the left and right keys, boost with Up, and dodge plasma barriers to survive City Drive's 35 seconds." |
| 38–55 | 17.0 s | 02 Skybound | `d-landing-skybound` then `d-sky` | GAME PAGE: "Plan the climb before you jump." / "Island routes, double-jump tips and a 90-second first island — laid out on one focused game page." — LIVE GAMEPLAY: "Hop the floating islands." / "Run with the arrow keys or WASD, jump with Space, and press it again in mid-air to double jump." |
| 55–72 | 17.0 s | 03 Cyber Maze | `d-landing-cyber-maze` then `d-cyber` | GAME PAGE: "Know the grid before you enter." / "Three procedural labyrinths — 9, 13 and 17 cells square — with 3, 4 and 5 keys each, explained before you enter." — LIVE GAMEPLAY: "Grab the keys. Find the exit." / "Move with WASD or the arrow keys, collect every energy key and dodge the sentinels patrolling the corridors." |
| 72–89 | 17.0 s | 04 Asteroid Escape | `d-landing-asteroid-escape` then `d-asteroid` | GAME PAGE: "Every threat has a direction." / "Three 40-second sectors, three hull plates and near-miss scoring, laid out with controls and field notes." — LIVE GAMEPLAY: "Weave through the debris belt." / "Fly with WASD or the arrow keys, collect energy cells and graze rocks for near-miss bonus points." |
| 89–106 | 17.0 s | 05 Gravity Shift | `d-landing-gravity-shift` then `d-gravity` | GAME PAGE: "Four walls. One rolling core." / "Three tunnels — 240, 280 and 320 units long — with four surfaces, gaps, bars, checkpoints and clear controls." — LIVE GAMEPLAY: "Roll the walls. Shift the gravity." / "Press D, Space or Right to rotate the tunnel, A or Left to rotate back; cross gaps, dodge bars and reach the core." |
| 106–112 | 6.0 s | Explore | `d-explore` from 13.45 s: Explore page, "neon" typed in the search field, grid filters live | "Type it. Find it." / "Search by name, genre or idea — the grid filters as you type." (tag EXPLORE · SEARCH & FILTERS) |
| 112–119 | 7.0 s | Categories | `d-cats` from 1.3 s: Racing & Running shelf, scroll, click Platformer | "Five genres. Five worlds." / "Pick a shelf — Racing & Running, Platformer, Puzzle & Adventure, Space Survival, Physics & Skill." |
| 119–126 | 7.0 s | Light / dark theme | `d-theme` from 4.3 s: Skybound page scrolled, light theme toggled, how-to section in light | "A theme for every room." / "Every page ships dark and light — and your choice is remembered on this device." |
| 126–132 | 6.0 s | Pause and resume | `d-pause` 0.0–6.0 s: Neon Rush run, pause dialog, resume | "Pause. Breathe. Resume." / "Press P or Esc any time — the run holds still until you come back." |
| 132–142 | 10.0 s | Under the hood | Rendered three-card sequence, editorial emphasis per card | "UNDER THE HOOD — Small stack. Serious craft."; 01 · STACK "Zero-build static site — Hand-written HTML, CSS and vanilla JavaScript. Three.js r170 is vendored — no bundler, no framework, no build step."; 02 · PRIVACY "Local-only by design — Scores, play counts and theme live in localStorage. No accounts, no ads, no third-party requests."; 03 · INPUT "Keyboard and touch — Every cabinet plays with keys or on-screen controls, with pause, resume and focus handling built in."; footer "Source, changelog and build notes on GitHub · github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub" |
| 142–152 | 10.0 s | Call to action | Rendered brand card; animated URL pulse rings; fades to dark at the end | Logo + "ARCADE GAMES PORTAL"; "Pick a cabinet. Press play."; "Five original Three.js games, free in your browser."; "PLAY FREE AT" + URL pill + pulse rings; chips "Free to play", "No installs", "No accounts", "Keyboard + touch"; "Source on GitHub · github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub" |
| 152–160 | 8.0 s | Final branded frame | Rendered card, 0.45 s fade-in, then static hold to the last frame | Logo, "ARCADE GAMES PORTAL", divider, "Five 3D worlds. One local arcade.", "PLAY FREE AT", URL at 78 px, five game chips, "Free · No installs · No accounts · Keyboard + touch", GitHub URL |

---

## 3. Technical QC

### 3.1 Container and stream facts (FFprobe on the delivered files)

| Property | 9:16 | 16:9 |
| --- | --- | --- |
| File | `social\9x16\advertisement.mp4` | `social\16x9\advertisement.mp4` |
| Size | 21,822,395 bytes (20.8 MiB) | 97,317,654 bytes (92.8 MiB) |
| Container | MP4 (isom family), `+faststart` — `moov` type at byte 36, before `mdat` type at byte 61,732 | MP4 (isom family), `+faststart` — `moov` type at byte 36, before `mdat` type at byte 174,012 |
| Overall bitrate | 3.12 Mb/s | 4.87 Mb/s |
| Duration | 56.000 s | 160.000 s |
| Frames | 1,680 | 4,800 |
| Frame rate | 30/1 fps, constant (`r_frame_rate` = `avg_frame_rate` = 30/1) | 30/1 fps, constant |
| Resolution / aspect | 1080 × 1920 (9:16) | 1920 × 1080 (16:9) |
| Video codec | H.264 High profile, level 4.2, `avc1`, yuv420p, CRF 18 master, GOP 60 (2 s) | H.264 High profile, level 4.2, `avc1`, yuv420p, CRF 18 master, GOP 60 (2 s) |
| Video bitrate | 2.90 Mb/s | 4.65 Mb/s |
| Audio codec | AAC-LC, 48 kHz, stereo, 192 kbps nominal (measured 207 kb/s) | AAC-LC, 48 kHz, stereo, 192 kbps nominal (measured 206 kb/s) |
| Full decode (`ffmpeg -f null -`) | rc 0, 0 errors | rc 0, 0 errors |

### 3.2 Frame-level and audio checks (FFmpeg filters on the delivered files)

| Check | 9:16 result | 16:9 result |
| --- | --- | --- |
| `blackdetect` (d ≥ 0.10 s, pix_th 0.06, pic_th 0.98) | 1 segment: 51.17–51.27 s (0.10 s) — the designed dip-to-dark between the CTA card and the final branded frame; no other black runs | 3 segments, all at designed dark transitions: 0.00–0.13 s (opening fade-in from dark into the cold open), 141.83–142.00 s (dip-to-dark before the CTA card) and 151.90–152.07 s (dip-to-dark between the CTA card and the final branded frame); no mid-scene black runs |
| `freezedetect` (n 0.002, d ≥ 0.5 s) | 3 holds, all benign: 44.40–45.13 s (end of Explore scroll before the caption card exits); 47.77–50.87 s (CTA card after its entrance; the low-alpha URL pulse ring still animates — 3,485 pixels change by >8 levels between 48.0 s and 48.95 s, below the detector's tolerance); 51.60 s–end (the designed static hold of the final branded frame after its 0.45 s fade-in) | 18 holds, all benign: 0.80 s Home hold while the third caption card is on screen (19.60–20.40); brief stationary moments in live play — Cyber Maze 1.03 s (70.33–71.37) and Asteroid Escape 0.93 s (86.93–87.87); Explore settling while "neon" is typed (0.57 s + 1.13 s); Categories scroll/hover hold before the Platformer click (1.10 s + 0.93 s); light-theme page hold (1.20 s + 1.73 s); the paused run behind the Pause dialog (2.33 s, static by design); the three static Under-the-hood cards (1.60 s, 2.43 s, 3.70 s — static by design); the CTA card after its entrance (0.50 s + 6.57 s — only the low-alpha URL pulse rings move, below detector tolerance); the final branded card after its 0.45 s fade-in (≈ 7.6 s to the end — static by design) |
| Loudness (`loudnorm` analysis) | **−14.20 LUFS** integrated, **−1.01 dBTP** true peak, LRA 1.5 LU; `volumedetect` mean −16.2 dB, max −1.0 dB | **−14.91 LUFS** integrated, **−0.48 dBTP** true peak, LRA 0.9 LU; `volumedetect` mean −16.9 dB, max −0.7 dB; no clipped samples |
| Audio integrity | Original synthesized bed; fades in from and out to silence (first and last 10 ms peaks < 0.002 / 0.0002 FS); no clipping | Original synthesized bed; fades in/out to silence; no clipping |
| Picture master integrity | Full render 1,680 frames; the CTA scene (frames 1371–1535) was re-rendered once to correct the GitHub label (§7) and spliced: frames 0–1370 are bit-identical to the master (frame-MD5 match), new CTA frames bit-identical to the new CTA render (166 frames), final-scene frames 1537–1679 re-encoded once from the decoded master (PSNR 57.9 dB Y / 59.1 dB average, min 55.2 dB); frame 1536 is uniform dark (mean RGB 2/5/12), matching the original fade-in-from-dark frame | Full render 4,800 frames (160.0 s, 1,954.9 s render); the CTA scene (frames 4260–4559) was re-rendered once with the corrected GitHub label, plus one pure-dark frame, and spliced: frames 0–4257 are bit-identical to the master (frame-MD5 match, 4,258 frames, stream copy); frames 4258–4799 were re-encoded once as one continuous 542-frame run (2 original frames + 301 new CTA/dark frames + 239 original final-scene frames). Measured PSNR of that run against its sources: original frames 4258–4259 match at 65.2 dB and pixel-identical; new CTA frames 56.7 dB Y / 57.6 dB average (min 53.5 dB); final-scene frames 60.0 dB Y / 61.0 dB average (min 55.4 dB). Frame 4560 (the first final-scene frame, pure dark, original mean RGB 2/5/12) is replaced by the appended pure-dark frame of the new CTA render |

### 3.3 Visual review (frames extracted from the delivered files)

Reviewed through contact sheets built from the delivered MP4s — scene midpoints, scene boundaries, CTA and last frame — plus full-size spot checks of the CTA card. The sheets and QC logs are kept in `evidence/video/` (`qc916v2-mid.jpg`, `qc916v2-trans.jpg`, `qc169final-mid.jpg`, `qc169v2-trans.jpg`, `qc169-landing-panels.jpg`, `f169-cta-final-strips.jpg`, `qc169-open.jpg`; logs `qc-916.txt`, `qc-169.txt`).

**9:16**

- Intro (1.1 s): headline, sub-lines and three chips read cleanly over the opaque scrim; the Neon Rush card is revealed at the bottom.
- All five game scenes: the caption card (956 px wide of 1080, bottom edge y = 1636) sits above the on-screen touch controls (which start at about y = 1650); headline 50–60 px, body 32 px; gameplay stays visible around it; no text overlaps the game HUD.
- Header row shows "ARCADE GAMES PORTAL · NN · GAME NAME" with the GAMEPLAY tag; the Explore card shows "ARCADE GAMES PORTAL" with the EXPLORE tag and no dangling separator.
- Explore: search bar, "Sort: Featured", GENRE and DIFFICULTY chips, "5 games of 5 match your filters", grid/list toggle and the scrolled Neon Rush card are all visible and legible.
- CTA (48.45 s frame): logo, wordmark, "Pick a cabinet. Press play.", sub-line, PLAY FREE AT + URL pill, four chips, "Source on GitHub" + GitHub URL — all legible at full size.
- Final frame (53.6 s and last frame 55.97 s): logo, name, divider, tagline, PLAY FREE AT, URL, five game chips (3 + 2), feature line and GitHub URL; identical from 51.65 s to the end.
- Transitions (`evidence/video/qc916v2-trans.jpg`): dip-to-dark cuts between scenes; boundary frames 1370/1371/1372, 1535/1536/1537/1538 and 1679 checked after the CTA splice — no stray frames, no repeated or missing scene frames.
- The Skybound take contains one real fall and respawn (about 14.3–15.4 s) followed by recovery — genuine gameplay, not a glitch.

**16:9**

- Cold open (4.5 s, 8.0 s): the left-scrim title "Five 3D worlds. / One local arcade." and its two sub-lines read cleanly over the live Neon Rush footage; at 8.0 s the bottom-left caption panel ("Recorded in-browser, in real time.") is legible while the gameplay stays visible above and to the right.
- Home (13.0 s): "Five cabinets, one front door." over the curated cards; the three "Three good places to start." cards and the page behind the panel are sharp at 1080p.
- Game-page panels (23.0 s for Neon Rush, plus extra full-resolution tiles at 40.0, 57.0, 74.0 and 91.0 s for Skybound, Cyber Maze, Asteroid Escape and Gravity Shift): all five landing pages show their own artwork, hero headline and facts; the GAME PAGE tag and the panel headline/body are legible and identical in style across the five.
- Live-gameplay panels (31.0, 47.0, 64.0, 81.0, 98.0 s): each shows the real game canvas with its own HUD, the "LIVE GAMEPLAY · NN / 05 · GAME NAME" tag and the matching control line; the panel sits bottom-left/bottom-centre below the HUD and never covers the play area's focal point.
- Explore (109.5 s): "Type it. Find it." over the Explore page with "neon" in the search field, the result count and filtered grid visible; sort and filter chips are legible.
- Categories (115.5 s): "Five genres. Five worlds." over the Racing & Running shelf with the Platformer chip highlighted.
- Theme (122.5 s): "A theme for every room." over the light-theme Skybound page, with the contrast between themes visible.
- Pause (129.0 s): "Pause. Breathe. Resume." over the Neon Rush pause dialog ("Take a breath.") and its Resume button.
- Under the hood (134.0, 137.0, 140.0 s): the three static cards — 01 STACK, 02 PRIVACY, 03 INPUT — each highlight in turn; the card copy and the footer "Source, changelog and build notes on GitHub · github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub" are legible at full size.
- CTA (147.0 s, full-size strip check): logo, wordmark, "Pick a cabinet. Press play.", sub-line, PLAY FREE AT + URL pill, four chips and "Source on GitHub · github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub" on one line — all legible; this is the re-rendered scene with the corrected label.
- Final frame (156.0 s and the 159.5 s strip): logo, "ARCADE GAMES PORTAL", divider, "Five 3D worlds. One local arcade.", PLAY FREE AT, URL, five game chips, "Free · No installs · No accounts · Keyboard + touch" and the GitHub URL; `freezedetect` confirms the frame is static from 152.4 s to the end (160.0 s), so the last frame matches the strip.
- Transitions after the CTA splice (`evidence/video/qc169v2-trans.jpg`): frames 4257/4258/4259/4260 (end of Under-the-hood → CTA fade-in), 4410 (new CTA mid-scene), 4559/4560/4562 (CTA fade to dark → appended dark frame → final fade-in) and 4617/4618/4799 (final card and last frame) show no stray, missing or repeated scene frames. The opening tiles (frames 0–15) show a clean fade-in from dark.

---

## 4. Genuine-footage and audio methodology

### Capture

- **Source:** the refined site itself, served from the repository working tree by a local Python `ThreadingHTTPServer` at `http://127.0.0.1:4173` (uncompressed; used only for recording).
- **Browser:** system Google Chrome (headless) with the real GPU (ANGLE), driven by Playwright from an external harness (`qa\capture-take.mjs`). Capture used CDP `Page.startScreencast` (JPEG, quality 92, every frame), i.e. the browser's own composited output.
- **16:9:** direct 1920 × 1080 viewport, device scale 1.
- **9:16:** a 1080 × 1920 page embedding the real site in a 540 × 960 CSS iframe scaled 2× — so the film shows the site's own ~540 px responsive layout rendered at 2× device scale, not a stretched or cropped desktop layout.
- **Input:** real Playwright mouse clicks, scrolling, hover and keyboard presses aimed at the site's own controls (Start/Play buttons, pause key, search typing, filter chips, light-theme toggle, touch pads). No game state was set from script, no scores were injected, no engine hooks were used, and no code in the repository was altered for capture.
- **Raw takes → intermediates:** screencast frames are variable-rate; `normalize.py` conforms each take to constant 30 fps H.264 intermediates in `video\cfr\` (`Take.iter_frames` repeats the latest captured frame when the screencast delivered fewer than 30 frames per second). Each take carries a JSON record of frame count and real input marker times. Scene windows are chosen so no scene asks for more frames than its intermediate holds.
- **Takes used:** 16:9 — `d-neon`, `d-sky`, `d-cyber`, `d-asteroid`, `d-gravity` (380 f each), `d-home` (368 f), `d-explore` (600 f), `d-cats` (270 f), `d-theme` (348 f), `d-pause` (180 f), `d-landing-{neon,sky,cyber,asteroid,gravity}` (240 f each). 9:16 — `m-neon`, `m-sky`, `m-cyber`, `m-asteroid`, `m-gravity` (225 f each), `m-explore` (180 f), `m-home-hero` (66 f).

### Composition

- `render169.py` and `render916.py` (Python, PIL + numpy) read the intermediates, draw the brand overlays (scrims, caption cards, title, under-the-hood, CTA and final cards), and pipe raw RGB frames to FFmpeg (`libx264`, preset medium, CRF 18, High@4.2, yuv420p, 30 fps, GOP 60, `+faststart`).
- Overlays are captions, scrims and brand cards only; they never alter game frames, HUD values or page text. Everything that looks like the site is the recorded site.
- No stock footage, stock images, engine renders, mock-ups, fabricated gameplay, speed changes or time remapping.

### Audio

- `audio_synth.py` (numpy + scipy) synthesizes the soundtrack from oscillators and filtered noise at 116 BPM — a synthwave bed with drum, bass, pad and riser/hit cues placed at the locked scene boundaries (9:16: 8 cues; 16:9: 18 cues).
- No samples, loops, third-party recordings or copyrighted music. The site's own Web Audio effects were not recorded; the soundtrack is an original synthesized score and is labelled as such in both metadata files.
- Raw beds: `bed-916.wav` 56.00 s (peak 0.920, RMS 0.165), `bed-169.wav` 160.00 s (peak 0.920, RMS 0.159); both fade in from and out to silence. Muxed as AAC-LC 48 kHz stereo 192 kbps with a −0.5 dB trim (9:16) and a −0.8 dB trim (16:9) from the 0.92-peak masters, so the delivered mixes measure −14.2 LUFS / −1.01 dBTP (9:16) and −14.9 LUFS / −0.5 dBTP (16:9). The 16:9 trim was lowered from −0.5 dB after the first mux measured a −0.26 dBTP true peak from AAC overshoot; the delivered −0.8 dB mux keeps about 0.5 dB of peak headroom with no clipped samples (`max_volume` −0.7 dB) (§3.2).

### Build & QA scripts (temporary, outside the repository)

`C:\Users\hamzz\AppData\Local\Temp\opencode\qa\capture-take.mjs` (capture), `...\video\normalize.py`, `render169.py`, `render916.py`, `gfx.py`, `overlays169.py`, `render_core.py`, `audio_synth.py`, `qc.py`, `make_zip.py`, `build\splice916.py`, `build\splice169.py`, `build\make_social_gfx.py` (thumbnail and carousel graphics). None of these are shipped in the site or committed.

---

## 5. Readability, mobile-safe layout and CTAs

- **9:16:** captions sit in a dark glass card (fill `rgba(7,11,18,236)`, accent border) spanning x ≈ 62–1018 of 1080 px (≈ 88% width) with its bottom edge at y = 1636, clear of the site's touch controls (≈ y 1650+) and the platform UI zones that vertical placements reserve at the bottom and top. Headlines are Bricolage Grotesque 50–60 px, body copy Inter 32 px, header micro-labels 18–20 px, all ≥ 4.5:1 contrast against the card; nothing is placed on busy gameplay without a scrim.
- **16:9:** the bottom caption panel sits inside the lower safe area and the gameplay HUD stays unobstructed for the top two thirds of the frame; the under-the-hood cards and both end cards are centred layout with generous margins.
- **URL and CTA:** `arcade-game-hub-coral.vercel.app` appears on a pill in both CTAs and as the largest line of both final frames (9:16: auto-fitted 52–76 px; 16:9: 78 px at 1080p), under the label "PLAY FREE AT". The GitHub URL and "Source on GitHub" appear on both CTA and final frames. The last frame of each film is a fully branded hold (4.8 s / 8.0 s) with logo, name, tagline, URL, all five game names and links. Both metadata.txt files and `linkedin.txt` repeat the URL in plain text.

---

## 6. Claims traceability

| Claim in the films or post | Where | Verified against |
| --- | --- | --- |
| "Five original Three.js games" / "Five 3D worlds. One local arcade." | Both films, final frames, post | Five `Games/<id>/` folders; `games.js` registry; Three.js r170 vendored at `Games/_shared/vendor/three.module.min.js` (MIT header); README "The collection"; Home hero H1/lead |
| "Free. No installs. No accounts." / chips "Free to play", "No installs", "No accounts" | Both films, post | Static HTML site with no login, paywall, install or account code; README opening paragraph |
| Game taglines, objectives, control lines (all five) | 9:16 game cards; 16:9 gameplay pages and LIVE panels; post | `Games/_shared/landing-data.js` — per-game `tagline`, `objective`, `controls`, `tipsEyebrow`, etc.; README collection table |
| Neon Rush: 3 sectors 35/40/45 s, A/D or Left/Right, boost Up/W, brake Down/S | 9:16 card; 16:9 page/live copy; post | `landing-data.js`; in-game HUD timer and level indicator captured on screen ("01 / 03", "00:34") |
| Skybound: 3 islands 90/100/110 s, arrows/WASD, Space jump, Space again double jump | 9:16 card; 16:9 page/live copy; post | `landing-data.js`; in-game HUD ("01 / 03", "01:27") |
| Cyber Maze: grids 9×9, 13×13, 17×17; 3/4/5 keys; WASD/arrows; sentinels; procedural labyrinths | 9:16 card; 16:9 page/live copy; post | `landing-data.js` (`ctaEyebrow: Signal Grid · nine tiles`, keys per grid); README game table |
| Asteroid Escape: 3 × 40 s sectors, hull plates, energy cells repair hull, near-miss graze bonus | 9:16 card; 16:9 page/live copy; post | `landing-data.js` objective; README table; in-game HUD ("HULL 3 / 3", "01 / 03") |
| Gravity Shift: 3 tunnels 240/280/320 units, four surfaces, D/Space/Right rotate, A/Left rotate back, gaps and bars, reach the core | 9:16 card; 16:9 page/live copy; post | `landing-data.js` objective/controls; README table; in-game HUD ("CHARGE", "01 / 03") |
| "Five genres. Five worlds." + the five genre names | 16:9 Categories; post | `games.js` categories; `categories.html` capture; `landing-data.js` |
| "Type it. Find it. Search by name, genre or idea — the grid filters as you type." | 16:9 Explore panel | `d-explore` capture: "neon" typed into Explore's search field and the grid filtered live; `pages.js`; QA interaction suite (Explore URL state and filters) pass |
| "Every page ships dark and light — and your choice is remembered on this device." | 16:9 theme panel | `theme-init.js`, `site.js` theme boot/persist; QA interaction suite theme checks (dark/light/system/invalid/blocked storage) pass |
| "Press P or Esc any time — the run holds still until you come back." | 16:9 pause panel | P/Esc pause handlers in all five games; shared-shell pause cancels `requestAnimationFrame` (0 schedules while paused, `qa-csp-loops`) and resumes; `d-pause` capture shows the dialog and resume |
| "Zero-build static site. Hand-written HTML, CSS and vanilla JavaScript. Three.js r170 is vendored — no bundler, no framework, no build step." | 16:9 under-the-hood card 01 | Repository has no `package.json`, bundler or framework for the site; HTML/CSS/JS files hand-written; Three.js r170 vendored; AUDIT-REPORT §2 inventory. (The temporary QA/Lighthouse harness uses npm packages outside the repository.) |
| "Local-only by design. Scores, play counts and theme live in localStorage. No accounts, no ads, no third-party requests." | 16:9 under-the-hood card 02 | README privacy table (`arcade-theme`, `arcade-play-stats`, `arcade-best-*`, `arcade-muted*`, `arcade-best-time-*`); `audit-static.py` 0 problems (no external assets); CSP `connect-src 'self'`; no analytics or ad code anywhere in the tree |
| "Keyboard and touch. Every cabinet plays with keys or on-screen controls, with pause, resume and focus handling built in." | 16:9 under-the-hood card 03 | Per-game touch controls (`touch.js`, `m-*`/`d-*` captures show on-screen pads); keyboard bindings in `landing-data.js`; pause/end dialog focus wrap; QA responsive 199/0. Physical-device touch was not tested (see §8) |
| "Source on GitHub" / "Source, changelog and build notes on GitHub" + GitHub URL | 9:16 CTA & final; 16:9 under-the-hood footer, CTA & final; post | Repository `origin` = `github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub`; `CHANGELOG.md`, `README.md` present. Deliberately not "open source" — no `LICENSE` file (F8) |
| "Recorded in-browser, in real time. Every gameplay clip in this film is a real capture from the site — no mock-ups, no engine renders." | 16:9 cold open panel | §4 methodology; raw takes in the temporary video folder, final contact sheets and QC logs in `evidence/video/` |
| "Five cabinets, one front door. A 3D hero, quick stats and three curated starting points open the page." / "Three good places to start. Then the full collection, recent updates and clear answers to common questions." / "A self-contained 3D arcade. The page explains the stack, the changelog and the rules before you play." | 16:9 Home panels 1–3 | Home page structure (`index.html`, `pages.js`): hero + 5/15/3D/0 stats, curated cards, full collection grid, updates, FAQ, "How it works" |
| "Real landing pages, full-screen play and one clear goal for every game." | Carousel slide 2 | Five per-game landing pages `Games/<id>/index.html` with objective, tips and controls from `landing-data.js`; full-screen cabinet shell (`game-shell.js`); README collection table |
| "3 procedural grids · 9×9 to 17×17" / "3 sectors × 40 s · collect energy cells" / "3 tunnels · 4 surfaces · reach the core" | Carousel slide 2 rows 03–05 | Same sources as the Cyber Maze, Asteroid Escape and Gravity Shift rows above (`landing-data.js`, README table) |
| "SEARCH “neon” · 2 OF 5 MATCH" pill + Explore capture | Carousel slide 3 | `d-explore` 18.0 s capture: "neon" typed in the Explore search field, on-screen counter "2 games of 5 match your filters", two result cards |
| "Scores and theme stay in localStorage · no accounts" / "Keys or on-screen controls · pause, resume, mute" | Carousel slide 3 cards 02–03 | README privacy table (`arcade-theme`, `arcade-best-*` …); pause dialog (`Games/_shared/game-shell.js`: "Resume run", "P to resume · M to mute"); per-game touch controls (`touch.js`) |
| "Pick a cabinet. Press play." and other slogans | CTAs, titles | Marketing copy, not factual claims |

---

## 7. Self-corrections made during review

- **GitHub label wording.** The first finished 9:16 render and the in-progress 16:9 render carried "Open source on GitHub". Because the repository has no `LICENSE` file (audit F8), that overstates the licence status, so the label was changed to **"Source on GitHub"** in both films. Only the CTA scene was re-rendered and spliced in (9:16: frames 0–1370 reused bit-for-bit, CTA replaced, final scene re-encoded once; 16:9: frames 0–4257 reused bit-for-bit, then one continuous 542-frame run covering the CTA and both joins re-encoded once; §3.2). The LinkedIn post uses "Source on GitHub" and the hashtag list uses `#IndieGameDev` instead of `#OpenSource`.
- **9:16 caption card header.** A trailing separator dot on cards without a number (Explore) was removed.
- **9:16 intro scrim.** The scrim was made fully opaque above y = 1150 and eased out to y = 1400 so the Home hero artwork shows through the scrim only as a faint backdrop and the Neon Rush card is revealed cleanly.
- **9:16 Explore take.** The raw take's "search" click landed while the field had scrolled out of view, so nothing was typed. The scene was kept as genuine footage of the Explore heading, search bar, sort, filters, result count and scrolled card, and the caption was worded to describe search and filters without claiming a typed query.
- **16:9 audio peak margin.** The first 16:9 mux (same −0.5 dB trim as the 9:16 film) measured a −0.26 dBTP true peak from AAC overshoot. The audio was re-muxed at a −0.8 dB trim (video stream copied untouched), giving −14.9 LUFS and −0.5 dBTP with no clipped samples.
- **Archive entry names.** A first ZIP build using `ZipFile.write()` on Windows silently produced `16/advertisement.mp4` for the 9:16 entry because `os.path.splitdrive()` treats `9:` as a drive letter. The packager now constructs `ZipInfo` objects directly; the delivered archive lists `9:16/...` and `16:9/...` exactly (§9).
- **16:9 master frame supply.** `d-home` (368 f) and `d-pause` (180 f) were re-normalized so the Home and Pause scenes never need to repeat a frame; the Explore window was moved to 13.45–19.45 s so the typed "neon" filter state is on screen.
- **Graphics — thumbnail spacing.** In the first thumbnail render the sub-headline's second line ended about 6 px from the hero card and the headline about 10 px from it. The right column was pulled in 8 px (588 px wide, 330 px hero), the headline set to 80 px and the sub-line to 26 px, so every left-column line keeps at least ~35 px clear of the card.
- **Graphics — slide 3 pill and wording.** The first "LIVE SEARCH · TYPED “neon” · 2 OF 5 MATCH" pill ran into the captured Explore heading ("Find your next world."). It was shortened to "SEARCH “neon” · 2 OF 5 MATCH" and now sits over empty background to the right of the heading. The third feature card was also corrected from "pause, mute, focus" to "pause, resume, mute": "focus" in the films means keyboard-focus handling, not a user-facing mode.
- **Graphics — slide 2 Asteroid frame and slide 4 balance.** The first Asteroid Escape thumbnail (8.5 s) was mostly empty space, so the 3.0 s frame (ringed planet, two asteroids, lit ship) was used instead. Slide 4 content was shifted down 40 px so the brand mark and the repository URL sit at equal ~165 px top and bottom margins.

---

## 8. What was not done or not tested

- **No publishing by this package.** Nothing was uploaded to LinkedIn, YouTube, TikTok or any other platform and no post was scheduled. `linkedin.txt` and the five PNGs are local files to add by hand; the two MP4s are local files. The site code, audit and evidence changes were committed by the repository owner as `34dafad` after delivery (see header); this report's social-graphics update is the only uncommitted change.
- **No playback on physical devices or in social apps.** "Playback" was verified by full FFmpeg decode of both delivered files, FFprobe stream facts, frame extraction and visual review, and loudness/peak analysis — not by watching in a hardware player, a phone browser, or a platform's upload/transcode preview. No real-device audio listening test (headphones/speakers) was done; the soundtrack is code-generated and checked numerically.
- **Sampled visual review.** Contact sheets covered every scene (midpoints, boundaries, CTA, final hold), with extra tiles for the five 16:9 game-page panels, plus full-size checks of the CTA cards, final-frame strips and the splice transitions; the remaining individual frames were not inspected one by one. Contact sheets and QC logs are kept in `evidence/video/`.
- **9:16 footage caveats** (kept deliberately, not hidden): the Explore take does not type a query (see §7); the Skybound take includes one genuine fall and respawn before recovery.
- **Raw capture is screen-cast, not a lossless recording.** The capture is JPEG-quality-92 screencast delivered at the browser's own variable rate, conformed to 30 fps by repeating the latest frame when needed; fast gameplay motion can therefore look slightly less smooth than a 60 fps gameplay capture. Gameplay timing itself is real-time (no speed-up).
- **In-game micro-text.** Captured UI text (e.g. HUD sub-labels and footer copy) is as small as the real 540 px mobile layout or 1080p desktop layout; overlaid captions carry the selling message and are typeset for legibility.
- **No licence change.** No `LICENSE` file was added to the repository; the videos and post therefore say "Source on GitHub". The vendored Three.js remains MIT-licensed as before.
- **No tracking or UTM links.** The URL shown is the plain live URL.
- **Site-level limits carry over:** see `POST-FIX-AUDIT.md` §7 (no real-device site testing, accessibility conformance not proven, F5 performance variance, F7 host headers, F8 no licence/lockfile, F9 JS-rendered catalogue).
- **No physical folder named `9:16` or `16:9`** on this Windows machine — see §1 and §9.
- **No social-platform upload or preview for the graphics.** The five PNGs were not uploaded to LinkedIn or YouTube and were not run through either platform's compressor. Review was on the delivered files at full size (every slide) plus a 320×180 thumbnail preview and a four-slide contact sheet; YouTube's duration badge / player overlay and LinkedIn's feed crop were not simulated. The PNGs are untagged 8-bit RGB without an embedded colour profile.
- **Graphics are not inside `advertisements.zip`.** The archive was built for the videos and metadata only; the five PNGs are loose files in `social\`.

---

## 9. Checksums and archive verification

All deliverables in `C:\Users\hamzz\OneDrive\Desktop\social\` — SHA-256 computed on the files on disk, 24 December 2026:

| File on disk | Bytes | SHA-256 |
| --- | ---: | --- |
| `linkedin.txt` | 2,540 | `24F29ABDA92110669413E5D6C2AE41BD5F4D63FCE3DBF920D4E45EED354BF632` |
| `9x16\advertisement.mp4` | 21,822,395 | `37C75D491E8919E48C2DA501A81EE35F54E55F6EBCAE149E00C063FD63363CF9` |
| `9x16\metadata.txt` | 2,846 | `DF8C6CDB3DF3DF50245D6EC2ABB096F9D7E311F567231A6E40C8525F3F4C574E` |
| `16x9\advertisement.mp4` | 97,317,654 | `80B007886FA45FEE5128B3FC9CB8D152DD4722D9DF956008288D7326C348C7B0` |
| `16x9\metadata.txt` | 3,260 | `499CB05DEF690DF728E8EACD800D8919D2804720592ADF65FF24E011A186A686` |
| `advertisements.zip` | 119,143,753 | `259A33F4D3DCE2BEFC9FB57E6693F55887DE16D0CFEF8B2C5EE585EB178C6A26` |

`advertisements.zip` contents (verified with Python `zipfile`):

| Entry name | Source on disk | Bytes | CRC-32 | Stored as | SHA-256 vs source |
| --- | --- | ---: | --- | --- | --- |
| `9:16/advertisement.mp4` | `9x16\advertisement.mp4` | 21,822,395 | `2f1866dd` | 21,822,395 (stored) | **match** |
| `9:16/metadata.txt` | `9x16\metadata.txt` | 2,846 | `af977f39` | 1,523 (deflated) | **match** |
| `16:9/advertisement.mp4` | `16x9\advertisement.mp4` | 97,317,654 | `4639af5d` | 97,317,654 (stored) | **match** |
| `16:9/metadata.txt` | `16x9\metadata.txt` | 3,260 | `5213e468` | 1,699 (deflated) | **match** |

- Entry list is exactly the four names above, in that order; `zipfile.testzip()` returns `OK`; the SHA-256 of every entry's extracted bytes equals the source file's.
- Both MP4s are stored uncompressed inside the archive (they are already H.264/AAC); only the two small text files are deflated.

### Social graphics (added 25 December 2026)

SHA-256 computed on the files in `C:\Users\hamzz\OneDrive\Desktop\social\`, 25 December 2026. Each file is byte-identical to its build copy in `video\build\out\`, and Pillow `verify()` plus an RGB reopen succeeded on every file:

| File on disk | Dimensions | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `thumbnail-16x9.png` | 1280×720 | 482,343 | `B0152766759BB971CE59EF12ED088DA65C79B1C728B76C4EBE8FD2DC1C0619F3` |
| `linkedin-carousel\slide-01.png` | 1080×1350 | 696,789 | `3920C5BF764AAC77866ACFD71A5C55FDF713DC677BC0FA14D1C2CD68617A4025` |
| `linkedin-carousel\slide-02.png` | 1080×1350 | 374,066 | `F57516F5EC46ADE9CDFA98590D6047F01D7954A63BECBF4474E7045AF420EB4C` |
| `linkedin-carousel\slide-03.png` | 1080×1350 | 443,451 | `9FD8504E16FA0850A9060E3D1EECB9ABA540F80D16983B3E6C1FF3BFECF9174E` |
| `linkedin-carousel\slide-04.png` | 1080×1350 | 257,472 | `C733DEEB4F42DDF61E65168B5BD4499B3100D06E1003B3E8E892FF4593C59B50` |

**Status note (25 December 2026):** on re-hashing, the five loose original deliverables (`linkedin.txt`, both MP4s and both metadata files) still matched the first table above, byte for byte. `social\advertisements.zip` was **not present** in `social\` at that check. A file named `advertisements.zip`, 119,143,753 bytes, deleted from `C:\Users\hamzz\OneDrive\Desktop\social`, is held in the Windows Recycle Bin (deleted 24 December 2026, 06:48 UTC) and its SHA-256 is `259A33F4D3DCE2BEFC9FB57E6693F55887DE16D0CFEF8B2C5EE585EB178C6A26` — identical to the archive verified above. It was left untouched; restoring it from the Recycle Bin or rebuilding it with `video\make_zip.py` reproduces the delivered archive.

---

## 10. Reproducing the build

The scripts live outside the repository in `C:\Users\hamzz\AppData\Local\Temp\opencode\` and are not part of the product:

1. `qa\threaded-server.py` — serve the repository at `127.0.0.1:4173`.
2. `qa\capture-take.mjs` — record the raw takes (Chrome + Playwright + CDP screencast).
3. `video\normalize.py` — conform raw takes to 30 fps CFR intermediates + marker JSON.
4. `video\render169.py` / `video\render916.py` — composite overlays and encode H.264 picture masters; `build\splice916.py` / `build\splice169.py` — splice the corrected CTA scene into each master.
5. `video\audio_synth.py` — synthesize the original beds; mux with FFmpeg (`-c:v copy -c:a aac -b:a 192k -ar 48000 -ac 2 -af volume=-0.5dB -shortest -movflags +faststart`, with `volume=-0.8dB` for the 16:9 film).
6. `video\qc.py` — FFprobe/FFmpeg QC (decode, black/freeze detection, loudness, contact sheets).
7. `video\make_zip.py` — build `social\advertisements.zip` with the exact `9:16/` and `16:9/` entry names and verify CRC/SHA-256.
8. `video\build\make_social_gfx.py` — composite the 16:9 thumbnail and the four carousel slides from the extracted captures in `video\build\assets\` (copied from `video\build\cand\`) using the `video\gfx.py` tokens and fonts; run `python make_social_gfx.py all` to write `video\build\out\`.

These scripts are kept for reproducibility only; they are not linked from the site and were not committed.
