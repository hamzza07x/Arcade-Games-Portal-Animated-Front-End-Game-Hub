/* ==========================================================================
   Arcade Games Portal — Recent Development Updates
   One central config for genuine, completed work only. Newest entries first.
   Dates use YYYY-MM-DD. The platform shows at most the five latest entries.
   Categories are fixed to: UI, Performance, Security, Games, Features.
   ========================================================================== */

window.ARCADE_UPDATE_CATEGORIES = ['UI', 'Performance', 'Security', 'Games', 'Features'];

window.ARCADE_UPDATES = [
    {
        date: '2026-12-30',
        title: 'Snow Rally joins the arcade as cabinet 06',
        category: 'Games',
        description: 'Added Snow Rally, a 3D winter rally built with Three.js on one 2.02 km alpine circuit with five road surfaces plus deep snow. It includes Time Trial, Checkpoint Rally and Free Drive modes, procedural snow and ice materials, a frozen lake with planar reflections, clear/light/heavy weather, a daylight-to-dusk transition, synthesized WebAudio, keyboard and touch controls, and local best times. The game is registered across Home, Explore, Categories, game overviews, sitemap.xml and llms.txt with original artwork.',
        games: ['snow-rally']
    },
    {
        date: '2026-12-21',
        title: 'Neon Rush starts with staged world loading',
        category: 'Performance',
        description: 'Neon Rush now builds its scene in yielding stages with visible progress, cancels cleanly on page exit and disposes resources on setup failure. In a constrained local Lighthouse retest, TBT measured 1,600 ms versus 5,970 ms before; startup is still a performance limitation, and no physical-device claim is made.',
        games: ['neon-rush']
    },
    {
        date: '2026-12-18',
        title: 'Platform-wide security hardening',
        category: 'Security',
        description: 'Moved the inline theme boot script into an external file and added a Content-Security-Policy through meta tags on every page, with real HTTP headers on Vercel and Netlify-style hosts. All dynamic output is escaped, saved play data is validated and clamped, external links carry rel="noopener noreferrer", and the public Neon Rush ?test debug hook was removed.',
        games: []
    },
    {
        date: '2026-12-18',
        title: 'Clearer navigation and a game-first visual system',
        category: 'UI',
        description: 'Home, Explore Games, Categories, Updates and About now share a five-link navigation with an accessible mobile menu and a proper 404 page. The dark and light themes follow the system preference on first visit, remember the visitor’s choice, and stay consistent across platform pages, game overviews and gameplay.',
        games: []
    },
    {
        date: '2026-12-18',
        title: 'Original logo, icons and gameplay artwork for every game',
        category: 'Games',
        description: 'Introduced an original Arcade Games Portal logo mark, favicon and app icons, a 1200x630 social card, and individual wordmark logos plus real gameplay thumbnails for Neon Rush, Skybound, Cyber Maze, Asteroid Escape and Gravity Shift. The new artwork is used in the header, footer, game cards, overview pages and metadata.',
        games: ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift']
    },
    {
        date: '2026-12-18',
        title: 'Faster loads with optimized images and fonts',
        category: 'Performance',
        description: 'Replaced the inline SVG card art with compressed WebP gameplay thumbnails that declare their dimensions and lazy-load below the fold. Bricolage Grotesque and Inter are now self-hosted, page scripts are deferred, expensive blur and shadow effects were trimmed, and Three.js still loads only on gameplay pages.',
        games: []
    },
];
