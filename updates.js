/* ==========================================================================
   Arcade Games Portal — developer updates
   Add an entry here and it appears under "What's New?" on the hub.
   Newest first is automatic; dates use YYYY-MM-DD.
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
        title: 'Neon Rush joins the arcade',
        category: 'New Game',
        version: '2.1.0',
        description: 'A new 3D cabinet arrives: pilot a hover-cycle through a neon city, collect energy orbs and dodge plasma barriers across three escalating sectors. A dedicated landing page covers the controls and tips; the game runs on desktop or phone with hold-touch steering, boost and brake.',
        games: ['neon-rush']
    },
    {
        date: '2026-12-14',
        title: 'Every game now has its own landing page',
        category: 'Feature',
        version: '2.0.0',
        description: 'All thirteen cabinets open on a dedicated overview with bespoke artwork, a plain-language introduction, how to play, controls, tips and a direct Play button. Snake keeps its original landing; the other twelve share a consistent cabinet layout while keeping their own colours and motifs.',
        games: ['snake', 'tetris', 'pong', 'breakout', '2048', 'minesweeper', 'memory', 'tic-tac-toe', 'connect-four', 'reaction-time', 'simon-says', 'whack-a-mole', 'rock-paper-scissors']
    },
    {
        date: '2026-12-14',
        title: 'A clearer route from arcade to game',
        category: 'Improvement',
        version: '2.0.0',
        description: 'The path is now consistent: hub, game overview, gameplay, then back to the overview or all games. Gameplay headers and end-of-run screens return to the cabinet overview, while the footer still leads to the full library. Browser back and forward follow the same route.',
        games: []
    },
    {
        date: '2026-12-14',
        title: 'Theme preference follows every screen',
        category: 'Improvement',
        version: '2.0.0',
        description: 'The saved arcade-theme choice now applies to the hub, all thirteen landing pages, every gameplay page, instructions, overlays and the new updates feed. Snake’s landing and gameplay pages gained the same dark and light theme toggle and palette as the rest of the arcade.',
        games: ['snake']
    },
    {
        date: '2026-12-14',
        title: 'Cabinet pages open faster',
        category: 'Performance',
        version: '2.0.0',
        description: 'Landing pages use the existing inline SVG artwork with no extra image requests. Each shared overview prefetches its game while the page is idle, so pressing Play feels immediate without loading gameplay code before it is needed.',
        games: []
    },
    {
        date: '2026-12-14',
        title: 'Gameplay navigation corrected',
        category: 'Bug Fix',
        version: '2.0.1',
        description: 'Gameplay pages previously sent players straight back to the hub from the header and end-of-run dialog. Those controls now return to the matching game overview, and the old duplicate footer links were replaced with a clear overview link plus the library link.',
        games: ['2048', 'breakout', 'connect-four', 'memory', 'minesweeper', 'pong', 'reaction-time', 'rock-paper-scissors', 'simon-says', 'tetris', 'tic-tac-toe', 'whack-a-mole']
    },
    {
        date: '2026-12-14',
        title: 'What’s New? lands on the hub',
        category: 'Announcement',
        version: '2.0.0',
        description: 'This section is now part of the arcade. Every future addition, improvement and fix gets a dated entry here, with a category, version and optional game links so the history stays easy to scan.',
        games: []
    }
];
