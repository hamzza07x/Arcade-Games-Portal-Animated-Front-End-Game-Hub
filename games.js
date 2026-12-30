/* ==========================================================================
   Arcade Games Portal — central game registry
   The six cabinets, their categories, local-record keys and artwork paths.
   Add a game here and it appears on every page, filter and picker.
   ========================================================================== */

window.ARCADE_CATEGORIES = [
    {
        name: 'Racing & Running',
        slug: 'racing-running',
        icon: 'runner',
        blurb: 'Speed, clean lines and the next sector. Keep your nerve and chase the record.'
    },
    {
        name: 'Platformer',
        slug: 'platformer',
        icon: 'steps',
        blurb: 'Floating islands, careful jumps and a finish line that keeps moving away.'
    },
    {
        name: 'Puzzle & Adventure',
        slug: 'puzzle-adventure',
        icon: 'maze',
        blurb: 'Keys, doors and a labyrinth that rewards a good sense of direction.'
    },
    {
        name: 'Space Survival',
        slug: 'space-survival',
        icon: 'orbit',
        blurb: 'Deep space, incoming rock and one small ship with three hull plates.'
    },
    {
        name: 'Physics & Skill',
        slug: 'physics-skill',
        icon: 'gravity',
        blurb: 'Gravity is a suggestion. Read the surface, shift the pull and keep rolling.'
    }
];

window.ARCADE_GAMES = [
    {
        id: 'neon-rush',
        title: 'Neon Rush',
        shortTitle: 'Neon Rush',
        description: 'Pilot a hover-cycle through a neon city at night. Collect energy orbs, dodge plasma barriers, and survive three escalating sectors.',
        category: 'Racing & Running',
        categories: ['Racing & Running'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Keyboard · touch',
        thumb: 'assets/games/neon-rush/thumb.webp',
        thumbAlt: 'Neon Rush gameplay: a hover-cycle riding a neon-lit highway between dark city towers at night',
        logo: 'assets/games/neon-rush/logo.svg',
        ogImage: 'assets/games/neon-rush/og.jpg',
        url: 'Games/neon-rush/index.html',
        playUrl: 'Games/neon-rush/game.html',
        available: true,
        accent: '#31e6ff',
        accent2: '#ff45cf',
        tags: ['3d', 'endless runner', 'neon', 'reflex', 'high score', 'night', 'hover-cycle'],
        added: '2026-12-15',
        order: 1,
        featured: true,
        stat: {
            label: 'Best score',
            keys: ['arcade-best-neon-rush'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: 'skybound',
        title: 'Skybound',
        shortTitle: 'Skybound',
        description: 'Leap across floating islands, gather sky crystals, and reach the finish portal before the clock runs out. Double jump is your best friend.',
        category: 'Platformer',
        categories: ['Platformer'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Keyboard · touch',
        thumb: 'assets/games/skybound/thumb.webp',
        thumbAlt: 'Skybound gameplay: a small yellow explorer on a mint-green floating island among clouds, with a glowing portal ahead',
        logo: 'assets/games/skybound/logo.svg',
        ogImage: 'assets/games/skybound/og.jpg',
        url: 'Games/skybound/index.html',
        playUrl: 'Games/skybound/game.html',
        available: true,
        accent: '#7cd6ff',
        accent2: '#ffd166',
        tags: ['3d', 'platformer', 'jumping', 'crystals', 'timer', 'floating islands', 'double jump'],
        added: '2026-12-15',
        order: 2,
        featured: true,
        stat: {
            label: 'Best score',
            keys: ['arcade-best-skybound'],
            mode: 'max',
            format: 'score'
        },
        timeStat: {
            label: 'Best run',
            keys: ['arcade-best-time-skybound'],
            mode: 'min',
            format: 'time'
        }
    },
    {
        id: 'cyber-maze',
        title: 'Cyber Maze',
        shortTitle: 'Cyber Maze',
        description: 'Navigate a neon labyrinth, collect energy keys, unlock the exit and escape before the timer hits zero. A minimap keeps the walls honest.',
        category: 'Puzzle & Adventure',
        categories: ['Puzzle & Adventure'],
        difficulty: 3,
        difficultyLabel: 'Hard',
        players: '1 player',
        controls: 'Keyboard · D-pad',
        thumb: 'assets/games/cyber-maze/thumb.webp',
        thumbAlt: 'Cyber Maze gameplay: a glowing orb on a gridded neon labyrinth floor with a minimap in the corner',
        logo: 'assets/games/cyber-maze/logo.svg',
        ogImage: 'assets/games/cyber-maze/og.jpg',
        url: 'Games/cyber-maze/index.html',
        playUrl: 'Games/cyber-maze/game.html',
        available: true,
        accent: '#5cf2b6',
        accent2: '#ffc857',
        tags: ['3d', 'maze', 'puzzle', 'keys', 'timer', 'labyrinth', 'minimap'],
        added: '2026-12-15',
        order: 3,
        featured: false,
        stat: {
            label: 'Best score',
            keys: ['arcade-best-cyber-maze'],
            mode: 'max',
            format: 'score'
        },
        timeStat: {
            label: 'Best escape',
            keys: ['arcade-best-time-cyber-maze'],
            mode: 'min',
            format: 'time'
        }
    },
    {
        id: 'asteroid-escape',
        title: 'Asteroid Escape',
        shortTitle: 'Asteroid Escape',
        description: 'Pilot a ship through a growing asteroid field. Collect cosmic energy, graze the rocks for bonus points, and survive all three sectors.',
        category: 'Space Survival',
        categories: ['Space Survival'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Keyboard · touch',
        thumb: 'assets/games/asteroid-escape/thumb.webp',
        thumbAlt: 'Asteroid Escape gameplay: a spacecraft flying through a dark starfield scattered with asteroids and a ringed planet',
        logo: 'assets/games/asteroid-escape/logo.svg',
        ogImage: 'assets/games/asteroid-escape/og.jpg',
        url: 'Games/asteroid-escape/index.html',
        playUrl: 'Games/asteroid-escape/game.html',
        available: true,
        accent: '#ff8a5c',
        accent2: '#8fb8ff',
        tags: ['3d', 'space', 'dodging', 'survival', 'high score', 'asteroids', 'spacecraft'],
        added: '2026-12-15',
        order: 4,
        featured: false,
        stat: {
            label: 'Best score',
            keys: ['arcade-best-asteroid-escape'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: 'gravity-shift',
        title: 'Gravity Shift',
        shortTitle: 'Gravity Shift',
        description: 'Roll a glowing energy ball through a gravity tunnel. Shift between floor, walls and ceiling to cross gaps, dodge bars and reach the core.',
        category: 'Physics & Skill',
        categories: ['Physics & Skill'],
        difficulty: 3,
        difficultyLabel: 'Hard',
        players: '1 player',
        controls: 'Keyboard · touch',
        thumb: 'assets/games/gravity-shift/thumb.webp',
        thumbAlt: 'Gravity Shift gameplay: a glowing golden ball inside a long neon gravity tunnel',
        logo: 'assets/games/gravity-shift/logo.svg',
        ogImage: 'assets/games/gravity-shift/og.jpg',
        url: 'Games/gravity-shift/index.html',
        playUrl: 'Games/gravity-shift/game.html',
        available: true,
        accent: '#ffd15c',
        accent2: '#6ef0d0',
        tags: ['3d', 'gravity', 'physics', 'skill', 'checkpoints', 'tunnel', 'energy ball'],
        added: '2026-12-15',
        order: 5,
        featured: true,
        stat: {
            label: 'Best score',
            keys: ['arcade-best-gravity-shift'],
            mode: 'max',
            format: 'score'
        },
        timeStat: {
            label: 'Best run',
            keys: ['arcade-best-time-gravity-shift'],
            mode: 'min',
            format: 'time'
        }
    },
    {
        id: 'snow-rally',
        title: 'Snow Rally',
        shortTitle: 'Snow Rally',
        description: 'Drive a rally hatchback up an alpine circuit of packed snow, hairpins and a frozen lake. Thread eight gates across five surfaces in Time Trial, Checkpoint Rally or Free Drive.',
        category: 'Racing & Running',
        categories: ['Racing & Running'],
        difficulty: 3,
        difficultyLabel: 'Hard',
        players: '1 player',
        controls: 'Keyboard · touch',
        thumb: 'assets/games/snow-rally/thumb.webp',
        thumbAlt: 'Snow Rally gameplay: a white rally hatchback with orange stripes on a snowy alpine stage beside a frozen lake',
        logo: 'assets/games/snow-rally/logo.svg',
        ogImage: 'assets/games/snow-rally/og.jpg',
        url: 'Games/snow-rally/index.html',
        playUrl: 'Games/snow-rally/game.html',
        available: true,
        accent: '#8fe9ff',
        accent2: '#ffb347',
        tags: ['3d', 'rally', 'driving', 'snow', 'ice', 'winter', 'time trial', 'checkpoints'],
        added: '2026-12-28',
        order: 6,
        featured: false,
        stat: {
            label: 'Best time',
            keys: ['arcade-best-time-snow-rally'],
            mode: 'min',
            format: 'lap'
        },
        timeStat: {
            label: 'Best rally',
            keys: ['arcade-best-rally-snow-rally'],
            mode: 'min',
            format: 'lap'
        }
    }
];
