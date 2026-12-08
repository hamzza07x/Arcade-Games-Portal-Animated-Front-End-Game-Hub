# Arcade Games Portal

A small, hand-built arcade in the browser. One cabinet, done properly: **Snake**, with three speeds, keyboard and touch controls, board themes, and local high scores.

The portal itself is a fully responsive single-page experience with a layered glass interface, a CSS-built 3D cabinet, dark and light themes, and motion that respects `prefers-reduced-motion`.

---

## Features

### The portal

- Dark and light themes, saved in `localStorage`; the first visit follows the system preference
- Layered glass surfaces, subtle perspective tilt, and floating cabinet details
- Responsive layouts for desktop, tablet, and phone — touch targets included
- Accessible navigation, visible focus states, and keyboard-friendly controls
- Animated boot screen, scroll reveals, and a game-launch transition
- Lightweight inline SVG icons and artwork (no icon library)

### The game

- Three difficulty levels: Easy, Medium, and Hard
- Arrow keys, WASD, on-screen D-pad, and swipe controls
- Pause and resume with `Esc` or the pause button
- Automatic pause when the tab loses focus
- Local high scores saved per difficulty, then surfaced back on the portal
- Five board themes: Classic, Forest, Ocean, Sunset, and Galaxy

---

## Tech stack

- **HTML5** — semantic structure
- **CSS3** — custom properties, glass surfaces, 3D transforms, animations
- **Vanilla JavaScript** — portal behavior, theme persistence, and the Snake game
- **Inline SVG** — icons and cabinet artwork
- **Google Fonts** — Bricolage Grotesque + Inter (with system fallbacks)

No jQuery, Bootstrap, or Font Awesome dependencies.

---

## Run locally

From the project root:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>.

The game can also be opened directly at `Games/Snake game/index.html` once a local server is running.

---

## Project structure

```
index.html                  Portal
style.css                   Portal styles and themes
script.js                   Portal behavior
favicon.svg                 Brand favicon
Games/
  Snake game/
    index.html              Snake landing page
    style.css               Landing page styles
    script.js               Landing page transition
    game/
      index.html            Game shell
      style.css             Game shell styles
      script.js             Snake logic
```

---

## Live demo

<https://arcade-game-hub-coral.vercel.app/>

High scores and theme choices are stored in the visitor's browser. Nothing is sent to a server.
