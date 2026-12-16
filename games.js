/* ==========================================================================
   Arcade Games Portal — central game registry
   The five cabinets, their categories and their local-record keys.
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
        controls: 'Keys · touch',
        thumbnail: 'neon-rush',
        url: 'Games/neon-rush/index.html',
        playUrl: 'Games/neon-rush/game.html',
        available: true,
        accent: '#31e6ff',
        accent2: '#ff45cf',
        tags: ['3d', 'endless runner', 'neon', 'reflex', 'high score'],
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
        controls: 'Keys · touch',
        thumbnail: 'skybound',
        url: 'Games/skybound/index.html',
        playUrl: 'Games/skybound/game.html',
        available: true,
        accent: '#7cd6ff',
        accent2: '#ffd166',
        tags: ['3d', 'platformer', 'jumping', 'crystals', 'timer'],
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
        controls: 'Keys · D-pad',
        thumbnail: 'cyber-maze',
        url: 'Games/cyber-maze/index.html',
        playUrl: 'Games/cyber-maze/game.html',
        available: true,
        accent: '#5cf2b6',
        accent2: '#ffc857',
        tags: ['3d', 'maze', 'puzzle', 'keys', 'timer'],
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
        controls: 'Keys · touch',
        thumbnail: 'asteroid-escape',
        url: 'Games/asteroid-escape/index.html',
        playUrl: 'Games/asteroid-escape/game.html',
        available: true,
        accent: '#ff8a5c',
        accent2: '#8fb8ff',
        tags: ['3d', 'space', 'dodging', 'survival', 'high score'],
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
        controls: 'Keys · touch',
        thumbnail: 'gravity-shift',
        url: 'Games/gravity-shift/index.html',
        playUrl: 'Games/gravity-shift/game.html',
        available: true,
        accent: '#ffd15c',
        accent2: '#6ef0d0',
        tags: ['3d', 'gravity', 'physics', 'skill', 'checkpoints'],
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
    }
];
