/* ==========================================================================
   Arcade Games Portal — developer updates
   A single changelog for genuine, completed work. Newest first.
   Dates use YYYY-MM-DD.
   ========================================================================== */

window.ARCADE_UPDATE_CATEGORIES = [
    'New Game',
    'Feature',
    'Improvement',
    'Bug Fix',
    'Performance',
    'Announcement'
];

window.ARCADE_UPDATES = [
    {
        date: '2026-12-15',
        title: 'Five worlds. One arcade.',
        category: 'Announcement',
        version: '3.0.0',
        description: 'The portal is now a five-game 3D arcade with its own multi-page home. Neon Rush leads the collection alongside Skybound, Cyber Maze, Asteroid Escape and Gravity Shift. Every cabinet has a landing page, a full gameplay shell and local records.',
        games: ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift']
    },
    {
        date: '2026-12-15',
        title: 'Gravity Shift bends the rules',
        category: 'New Game',
        version: '3.0.0',
        description: 'The fifth cabinet is a gravity tunnel. Roll an energy ball along four surfaces, switch the pull with Space, cross gaps, time the rotating bars and reach the core. Three levels, checkpoints and a completion time to beat.',
        games: ['gravity-shift']
    },
    {
        date: '2026-12-15',
        title: 'Asteroid Escape leaves orbit',
        category: 'New Game',
        version: '3.0.0',
        description: 'A deep-space survival run with a procedurally scattered asteroid field, cosmic energy pickups, three hull plates and three escalating sectors. Near misses pay bonus points; the field never stops coming.',
        games: ['asteroid-escape']
    },
    {
        date: '2026-12-15',
        title: 'Cyber Maze unlocks the grid',
        category: 'New Game',
        version: '3.0.0',
        description: 'A neon labyrinth with three hand-tuned maze sizes, energy keys, locked doors, patrolling sentinels and a fog-of-war minimap. Escape before the timer expires and bank the best completion time.',
        games: ['cyber-maze']
    },
    {
        date: '2026-12-15',
        title: 'Skybound opens the skyways',
        category: 'New Game',
        version: '3.0.0',
        description: 'The first platformer in the collection: floating islands, a double jump, moving platforms, sky crystals and a finish portal on every level. Falling returns you to the last checkpoint, not the start.',
        games: ['skybound']
    },
    {
        date: '2026-12-15',
        title: 'Neon Rush carries the night circuit forward',
        category: 'Improvement',
        version: '3.0.0',
        description: 'The original 3D runner is preserved and polished: share copy now matches the rest of the arcade, the gameplay chrome honours the saved light or dark theme, and every route points at the new multi-page site.',
        games: ['neon-rush']
    },
    {
        date: '2026-12-15',
        title: 'A true multi-page arcade',
        category: 'Feature',
        version: '3.0.0',
        description: 'Home, Explore Games, Categories, My Favorites, Recently Played, Updates and About are now independent pages with their own URLs. Shared navigation, active states, browser history, refresh-safe routes and cross-page transitions keep the site coherent.',
        games: []
    },
    {
        date: '2026-12-15',
        title: 'Favorites, recents and play counts',
        category: 'Feature',
        version: '3.0.0',
        description: 'Games can be saved from any card, recent launches are recorded automatically, and the popular row is ordered by real local play counts instead of guesswork. All three survive a refresh.',
        games: []
    },
    {
        date: '2026-12-15',
        title: 'One glass interface, two themes',
        category: 'Feature',
        version: '3.0.0',
        description: 'The new platform uses a shared liquid-glass design language with per-game accents. Dark and light palettes follow the saved preference or the system setting, including gameplay HUDs and overlays.',
        games: []
    },
    {
        date: '2026-12-15',
        title: 'Lighter scenes, faster starts',
        category: 'Performance',
        version: '3.0.0',
        description: 'Every 3D game loads Three.js and its scene only when the gameplay page opens. Scenes use pooled objects, shared geometry, capped pixel ratios and a hard live-object budget; renderers and materials are disposed when a run ends or the page is left.',
        games: ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift']
    },
    {
        date: '2026-12-15',
        title: 'Touch controls built for phones',
        category: 'Improvement',
        version: '3.0.0',
        description: 'Every cabinet now has a complete touch layout: hold pads for Neon Rush and Asteroid Escape, a virtual stick and jump button for Skybound, a D-pad for Cyber Maze, and a stick plus gravity switch for Gravity Shift. Gameplay pages lock scrolling and respect safe areas.',
        games: ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift']
    },
    {
        date: '2026-12-15',
        title: 'Routing, theme and share fixes',
        category: 'Bug Fix',
        version: '3.0.1',
        description: 'Fixed gameplay links that still pointed at the old hub anchors, removed a theme flash on first paint, made share fallbacks pre-filled and selectable, and corrected keyboard pause handling on layouts where the browser reports an empty key code.',
        games: ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift']
    },
    {
        date: '2026-12-15',
        title: 'The classic cabinets retire',
        category: 'Announcement',
        version: '3.0.0',
        description: 'Snake, Tetris, Pong, Breakout, 2048, Minesweeper, Memory Match, Tic Tac Toe, Connect Four, Reaction Time, Simon Says, Whack-a-Mole and Rock Paper Scissors have left the collection. Their folders, registry entries and landing content were removed; shared utilities and Neon Rush were kept.',
        games: []
    }
];
