/* ==========================================================================
   Arcade Games Portal — Recent Development Updates
   One central config for genuine, completed work only. Newest entries first.
   Dates use YYYY-MM-DD. The platform shows at most the five latest entries.
   Categories are fixed to: UI, Performance, Security, Games, Features.
   ========================================================================== */

window.ARCADE_UPDATE_CATEGORIES = ['UI', 'Performance', 'Security', 'Games', 'Features'];

window.ARCADE_UPDATES = [
    {
        date: '2026-12-18',
        title: 'Platform-wide security hardening',
        category: 'Security',
        description: 'Moved the inline theme boot script into an external file and added a Content-Security-Policy through meta tags on every page, with real HTTP headers on Vercel and Netlify-style hosts. All dynamic output is escaped, saved play data is validated and clamped, external links carry rel="noopener noreferrer", and the public Neon Rush ?test debug hook was removed.',
        games: []
    },
    {
        date: '2026-12-18',
        title: 'New navigation and a rebuilt liquid-glass interface',
        category: 'UI',
        description: 'Home, Explore Games, Categories, Updates and About now share a simplified five-link navigation with an accessible mobile menu and a proper 404 page. The redesign adds a dark and light liquid-glass system that follows the system theme on first visit, remembers your choice and keeps contrast consistent across pages, game overviews and gameplay.',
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
    {
        date: '2026-12-18',
        title: 'FAQ, a fuller About page and richer search metadata',
        category: 'Features',
        description: 'Home now answers common questions about the arcade, About documents the developer\u2019s verified background, skills and selected projects, and Explore and Categories are URL-driven. Added sitemap.xml, robots.txt, llms.txt, a web app manifest and structured data for the website, games, breadcrumbs, FAQ and person.',
        games: []
    }
];
