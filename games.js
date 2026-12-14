/* ==========================================================================
   Arcade Games Portal — game registry
   Add a game here and it appears in the library, categories, search,
   favourites and random selection automatically.
   ========================================================================== */

window.ARCADE_CATEGORIES = [
    {
        name: 'Classic Arcade',
        icon: 'joystick',
        blurb: 'Reflex-driven originals. Short runs, high scores, one more go.'
    },
    {
        name: 'Puzzle',
        icon: 'puzzle',
        blurb: 'Slow-burn logic and satisfying clicks. No timer unless you want one.'
    },
    {
        name: 'Casual',
        icon: 'bolt',
        blurb: 'Quick sessions with immediate feedback. Easy to start, hard to stop.'
    },
    {
        name: 'Strategy',
        icon: 'chess',
        blurb: 'Think a move ahead. Duel the CPU or pass the device to a friend.'
    },
    {
        name: 'Multiplayer',
        icon: 'users',
        blurb: 'Local two-player modes for the same keyboard, mouse or touchscreen.'
    }
];

window.ARCADE_GAMES = [
    {
        id: 'snake',
        title: 'Snake',
        description: 'Guide a growing snake to the fruit without hitting a wall or your own tail. Three speeds, crisp swipe controls, and a local best to beat.',
        category: 'Classic Arcade',
        categories: ['Classic Arcade'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Keys · swipe',
        thumbnail: 'snake',
        url: 'Games/Snake game/index.html',
        playUrl: 'Games/Snake game/game/index.html',
        available: true,
        accent: '#8ce0a6',
        tags: ['grow', 'reflex', 'high score', 'retro'],
        stat: {
            label: 'Best score',
            keys: ['snakeHighScoreEasy', 'snakeHighScoreMedium', 'snakeHighScoreHard'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: 'tetris',
        title: 'Tetris',
        description: 'Rotate falling pieces, clear full lines, and keep the stack away from the ceiling. Includes a next queue, hold slot and rising levels.',
        category: 'Classic Arcade',
        categories: ['Classic Arcade'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Keys · touch pad',
        thumbnail: 'tetris',
        url: 'Games/tetris/index.html',
        playUrl: 'Games/tetris/game.html',
        available: true,
        accent: '#ff9a63',
        tags: ['blocks', 'lines', 'falling', 'high score'],
        stat: {
            label: 'Best score',
            keys: ['arcade-best-tetris'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: 'pong',
        title: 'Pong',
        description: 'Hold the centre and outlast the rally. Play a sharp CPU or share the keyboard for a local duel. First to seven takes the match.',
        category: 'Classic Arcade',
        categories: ['Classic Arcade', 'Multiplayer'],
        difficulty: 1,
        difficultyLabel: 'Easy',
        players: '1–2 players',
        controls: 'Drag · W/S · arrows',
        thumbnail: 'pong',
        url: 'Games/pong/index.html',
        playUrl: 'Games/pong/game.html',
        available: true,
        accent: '#f2d7a0',
        tags: ['sports', 'duel', 'reflex', 'two player'],
        stat: {
            label: 'CPU wins',
            keys: ['arcade-wins-pong'],
            mode: 'max',
            format: 'wins'
        }
    },
    {
        id: 'breakout',
        title: 'Breakout',
        description: 'Bounce the ball, clear every brick, and keep the paddle underneath it. Three lives, escalating speed, and a stubborn last row.',
        category: 'Classic Arcade',
        categories: ['Classic Arcade'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Mouse · arrows',
        thumbnail: 'breakout',
        url: 'Games/breakout/index.html',
        playUrl: 'Games/breakout/game.html',
        available: true,
        accent: '#ff8a70',
        tags: ['bricks', 'paddle', 'ball', 'high score'],
        stat: {
            label: 'Best score',
            keys: ['arcade-best-breakout'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: '2048',
        title: '2048',
        description: 'Slide numbered tiles, merge matching pairs, and build a single tile worth 2048. Simple rules, dangerously long sessions.',
        category: 'Puzzle',
        categories: ['Puzzle'],
        difficulty: 1,
        difficultyLabel: 'Easy',
        players: '1 player',
        controls: 'Arrows · swipe',
        thumbnail: '2048',
        url: 'Games/2048/index.html',
        playUrl: 'Games/2048/game.html',
        available: true,
        accent: '#e8b878',
        tags: ['numbers', 'merge', 'tiles', 'brain'],
        stat: {
            label: 'Best score',
            keys: ['arcade-best-2048'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: 'minesweeper',
        title: 'Minesweeper',
        description: 'Read the numbers, flag the mines, and clear the field without a wrong step. First click is always safe; the rest is on you.',
        category: 'Puzzle',
        categories: ['Puzzle'],
        difficulty: 3,
        difficultyLabel: 'Hard',
        players: '1 player',
        controls: 'Tap · right-click',
        thumbnail: 'minesweeper',
        url: 'Games/minesweeper/index.html',
        playUrl: 'Games/minesweeper/game.html',
        available: true,
        accent: '#a8d8c4',
        tags: ['logic', 'flags', 'mines', 'brain'],
        stat: {
            label: 'Best time',
            keys: ['arcade-best-minesweeper'],
            mode: 'min',
            format: 'time'
        }
    },
    {
        id: 'memory',
        title: 'Memory Match',
        description: 'Flip two cards at a time and pair every symbol. Fewer moves and a quicker clock are the only things that matter.',
        category: 'Puzzle',
        categories: ['Puzzle'],
        difficulty: 1,
        difficultyLabel: 'Easy',
        players: '1 player',
        controls: 'Tap / click',
        thumbnail: 'memory',
        url: 'Games/memory-match/index.html',
        playUrl: 'Games/memory-match/game.html',
        available: true,
        accent: '#ffc46b',
        tags: ['cards', 'memory', 'pairs', 'brain'],
        stat: {
            label: 'Best moves',
            keys: ['arcade-best-memory'],
            mode: 'min',
            format: 'moves'
        }
    },
    {
        id: 'tic-tac-toe',
        title: 'Tic Tac Toe',
        description: 'Three in a row against a CPU that does not miss, or a friend on the same screen. Draws are common; wins are earned.',
        category: 'Strategy',
        categories: ['Strategy', 'Multiplayer'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1–2 players',
        controls: 'Tap / click',
        thumbnail: 'tic-tac-toe',
        url: 'Games/tic-tac-toe/index.html',
        playUrl: 'Games/tic-tac-toe/game.html',
        available: true,
        accent: '#d8e39a',
        tags: ['grid', 'three in a row', 'duel', 'two player'],
        stat: {
            label: 'CPU wins',
            keys: ['arcade-wins-tic-tac-toe'],
            mode: 'max',
            format: 'wins'
        }
    },
    {
        id: 'connect-four',
        title: 'Connect Four',
        description: 'Drop discs, build a line of four, and block your opponent before they beat you to it. A little luck, a lot of looking ahead.',
        category: 'Strategy',
        categories: ['Strategy', 'Multiplayer'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1–2 players',
        controls: 'Tap / click',
        thumbnail: 'connect-four',
        url: 'Games/connect-four/index.html',
        playUrl: 'Games/connect-four/game.html',
        available: true,
        accent: '#f08a5d',
        tags: ['discs', 'four in a row', 'duel', 'two player'],
        stat: {
            label: 'CPU wins',
            keys: ['arcade-wins-connect-four'],
            mode: 'max',
            format: 'wins'
        }
    },
    {
        id: 'reaction-time',
        title: 'Reaction Time',
        description: 'Wait for green, then tap or press as fast as humanly possible. Five rounds, one average, no excuses.',
        category: 'Casual',
        categories: ['Casual'],
        difficulty: 1,
        difficultyLabel: 'Easy',
        players: '1 player',
        controls: 'Tap · space',
        thumbnail: 'reaction-time',
        url: 'Games/reaction-time/index.html',
        playUrl: 'Games/reaction-time/game.html',
        available: true,
        accent: '#ffe36e',
        tags: ['speed', 'reflex', 'timer', 'quick'],
        stat: {
            label: 'Best time',
            keys: ['arcade-best-reaction'],
            mode: 'min',
            format: 'ms'
        }
    },
    {
        id: 'simon-says',
        title: 'Simon Says',
        description: 'Watch the sequence, repeat it, and survive one more colour every round. Four pads, four tones, no room for autopilot.',
        category: 'Casual',
        categories: ['Casual'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Tap · 1–4',
        thumbnail: 'simon-says',
        url: 'Games/simon-says/index.html',
        playUrl: 'Games/simon-says/game.html',
        available: true,
        accent: '#8ad6ff',
        tags: ['memory', 'sequence', 'tones', 'quick'],
        stat: {
            label: 'Best level',
            keys: ['arcade-best-simon'],
            mode: 'max',
            format: 'level'
        }
    },
    {
        id: 'whack-a-mole',
        title: 'Whack-a-Mole',
        description: 'Thirty seconds. Nine holes. One mallet. Tap the moles before they duck and avoid anything that is not a mole.',
        category: 'Casual',
        categories: ['Casual'],
        difficulty: 1,
        difficultyLabel: 'Easy',
        players: '1 player',
        controls: 'Tap · 1–9',
        thumbnail: 'whack-a-mole',
        url: 'Games/whack-a-mole/index.html',
        playUrl: 'Games/whack-a-mole/game.html',
        available: true,
        accent: '#8fda9d',
        tags: ['speed', 'tapping', 'timer', 'quick'],
        stat: {
            label: 'Best score',
            keys: ['arcade-best-whack'],
            mode: 'max',
            format: 'score'
        }
    },
    {
        id: 'rock-paper-scissors',
        title: 'Rock Paper Scissors',
        description: 'Three gestures, endless mind games. Read the house, protect your streak, and settle it the old-fashioned way.',
        category: 'Casual',
        categories: ['Casual'],
        difficulty: 1,
        difficultyLabel: 'Easy',
        players: '1 player',
        controls: 'Tap / click',
        thumbnail: 'rock-paper-scissors',
        url: 'Games/rock-paper-scissors/index.html',
        playUrl: 'Games/rock-paper-scissors/game.html',
        available: true,
        accent: '#ffab87',
        tags: ['classic', 'duel', 'streak', 'quick'],
        stat: {
            label: 'Best streak',
            keys: ['arcade-best-rps'],
            mode: 'max',
            format: 'streak'
        }
    },
    {
        id: 'neon-rush',
        title: 'Neon Rush',
        description: 'Pilot a hover-cycle through a neon city at night. Collect energy orbs, dodge plasma barriers, and survive three escalating sectors in a short 3D endless run.',
        category: 'Classic Arcade',
        categories: ['Classic Arcade'],
        difficulty: 2,
        difficultyLabel: 'Medium',
        players: '1 player',
        controls: 'Keys · touch',
        thumbnail: 'neon-rush',
        url: 'Games/neon-rush/index.html',
        playUrl: 'Games/neon-rush/game.html',
        available: true,
        accent: '#31e6ff',
        tags: ['3d', 'runner', 'neon', 'reflex', 'high score'],
        stat: {
            label: 'Best score',
            keys: ['arcade-best-neon-rush'],
            mode: 'max',
            format: 'score'
        }
    }
];
