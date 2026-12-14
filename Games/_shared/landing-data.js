/* ==========================================================================
   Arcade Games Portal — game landing page content
   One entry per game. The shared landing renderer reads from this file so
   every cabinet page has its own words, controls and tips without repeating
   markup across thirteen HTML files.
   ========================================================================== */

window.ARCADE_LANDING = {
    snake: {
        overline: 'The original reflex test',
        tagline: 'Eat. Grow. Repeat.',
        intro: 'Guide a growing snake to the fruit without hitting a wall or your own tail. Three speeds, crisp steering, and a high score that lives in this browser.',
        about: [
            'Snake is the purest arcade loop: one more fruit, one more square of tail, one more chance to misjudge a corner. The rules fit on a napkin and the tension builds with every bite.',
            'This cabinet keeps the original feel and adds quality-of-life touches: three speed settings, five board themes, pause and resume, and separate local bests for each difficulty.'
        ],
        objective: 'Eat as much fruit as possible. Every bite grows the snake and raises the score; the run ends when the head meets a wall or your own body.',
        steps: [
            'Choose Easy, Medium or Hard from the cabinet before you start.',
            'Steer with the arrow keys, WASD, the on-screen pad, or a swipe.',
            'Eat the fruit to grow and score. The snake never gets shorter.',
            'Pause with Esc or P. Press start to begin a fresh run.'
        ],
        tips: [
            'Turn early and hug the outside lanes; cutting corners is how runs end.',
            'On faster settings, keep a mental buffer between the head and the walls.',
            'Use the board theme that makes the fruit easiest to spot on your screen.'
        ],
        controls: [
            { label: 'Steer', keys: ['↑', '↓', '←', '→', 'WASD'] },
            { label: 'Pause', keys: ['Esc', 'P'] },
            { label: 'Touch', keys: ['Swipe', 'D-pad'] },
            { label: 'Start', keys: ['Enter', 'Tap'] }
        ],
        floaters: ['3 speeds', '5 board themes'],
        artCaption: 'Playfield 01',
        artNote: 'Keys, swipe or tap'
    },

    tetris: {
        overline: 'The falling-block standard',
        tagline: 'Stack. Clear. Repeat.',
        intro: 'Rotate falling pieces, keep the stack away from the ceiling, and clear full lines. The next queue is visible, the hold slot is ready, and the pace keeps climbing.',
        about: [
            'Tetris is a game about making room. Every piece is both a solution and a problem, and the board only gets more crowded while you think about it.',
            'This version includes a seven-piece next queue, a hold slot, soft and hard drops, and levels that speed up every ten lines. It is the full loop, sized for a keyboard or a thumb.'
        ],
        objective: 'Clear as many lines as possible before the stack reaches the top. Four lines at once is a Tetris and pays the most points.',
        steps: [
            'Start the run when the board is clear.',
            'Move and rotate the falling piece to fill horizontal rows.',
            'Complete a row to clear it. Complete four at once for the biggest score.',
            'Every ten lines raises the level and the drop speed. Survive as long as you can.'
        ],
        tips: [
            'Keep the stack flat. Tall wells are harder to recover from than a messy top.',
            'Hold a piece when the one you have does not fit your plan.',
            'Use hard drop when you are certain; soft drop buys time to adjust.'
        ],
        controls: [
            { label: 'Move', keys: ['←', '→'] },
            { label: 'Rotate', keys: ['↑', 'X'] },
            { label: 'Soft drop', keys: ['↓'] },
            { label: 'Hard drop', keys: ['Space'] },
            { label: 'Hold piece', keys: ['C'] },
            { label: 'Pause', keys: ['P', 'Esc'] }
        ],
        floaters: ['Next + hold', '10 lines per level'],
        artCaption: 'Playfield 02',
        artNote: 'Next queue · hold slot'
    },

    pong: {
        overline: 'The original duel',
        tagline: 'Hold the line. Take the match.',
        intro: 'Hold the centre and outlast the rally. Play a sharp CPU or share the keyboard for a local duel. First to seven takes the match.',
        about: [
            'Pong is two paddles, one ball and a very short list of excuses. The ball speeds up with every rally, and the first player to seven points wins the match.',
            'Take on the CPU or pass the keyboard to a friend. Drag the paddle on a touchscreen, or use W/S and the arrow keys for two-player local play.'
        ],
        objective: 'Score seven points before your opponent. Hit the ball past their paddle; miss it and they get the point.',
        steps: [
            'Pick CPU or two-player mode.',
            'Serve, then move your paddle to meet the ball.',
            'The ball deflects at an angle based on where it hits the paddle.',
            'First to seven wins the match. Pause any time with P or Esc.'
        ],
        tips: [
            'Aim with the edge of the paddle, not just the middle; the angle changes the return.',
            'Do not chase the ball too early. Small corrections beat big swings.',
            'In two-player mode, talk less and cover your half of the court.'
        ],
        controls: [
            { label: 'Player 1', keys: ['W', 'S'] },
            { label: 'Player 2', keys: ['↑', '↓'] },
            { label: 'Touch', keys: ['Drag'] },
            { label: 'Pause', keys: ['P', 'Esc'] }
        ],
        floaters: ['First to 7', 'CPU or 2P'],
        artCaption: 'Court 01',
        artNote: 'Drag, W/S or arrows'
    },

    breakout: {
        overline: 'Brick by brick',
        tagline: 'Keep the ball alive.',
        intro: 'Bounce the ball, clear every brick, and keep the paddle underneath it. Three lives, a faster wall each level, and no room to look away.',
        about: [
            'Breakout is a study in small adjustments. The paddle is always slightly too far away, the ball always finds the last brick, and the wall comes back stronger when you clear it.',
            'Move with the mouse or arrow keys, launch with Space, and protect three lives. Every level rebuilds the wall and pushes the ball a little faster.'
        ],
        objective: 'Destroy every brick in the wall without losing all three lives. Clearing a wall moves you to the next, faster level.',
        steps: [
            'Move the paddle below the ball before launching.',
            'Press Space or Enter to send the ball upward.',
            'Bounce the ball into the bricks and keep it away from the floor.',
            'Clear the wall to rebuild it at a higher speed. Three misses ends the run.'
        ],
        tips: [
            'Hit the ball with the side of the paddle to change its angle.',
            'Clear the edges first; a wide gap gives the ball room to travel.',
            'Slow down when the ball is near the floor. Panic usually costs a life.'
        ],
        controls: [
            { label: 'Paddle', keys: ['Mouse', '←', '→'] },
            { label: 'Launch', keys: ['Space', 'Enter'] },
            { label: 'Pause', keys: ['P', 'Esc'] },
            { label: 'Touch', keys: ['Drag'] }
        ],
        floaters: ['3 lives', 'Endless levels'],
        artCaption: 'Wall 01',
        artNote: 'Mouse, keys or touch'
    },

    '2048': {
        overline: 'The number puzzle',
        tagline: 'Slide. Merge. Keep going.',
        intro: 'Slide numbered tiles, merge matching pairs, and build a single tile worth 2048. Simple rules, dangerously long sessions, and an undo for the moves you regret.',
        about: [
            'Every swipe moves the whole board. Matching numbers merge into their sum, new tiles appear, and the empty space quietly disappears.',
            'The goal is a 2048 tile, but the real game is keeping enough room to move. Undo is there for the one move you saw coming a second too late.'
        ],
        objective: 'Merge matching tiles until one reaches 2048. The run ends when the board is full and no merges are possible.',
        steps: [
            'Swipe or use the arrow keys to slide every tile at once.',
            'Two tiles with the same number merge into one larger tile.',
            'Keep merging to reach 2048 and chase a higher score.',
            'Use undo if a move closes the board. Start a new game any time.'
        ],
        tips: [
            'Keep your largest tile in a corner and build around it.',
            'Avoid alternating directions; a stable edge is easier to manage.',
            'Undo is for mistakes, not for rerolling the whole board.'
        ],
        controls: [
            { label: 'Slide', keys: ['↑', '↓', '←', '→'] },
            { label: 'Touch', keys: ['Swipe'] },
            { label: 'Undo', keys: ['Z'] },
            { label: 'New game', keys: ['Button'] }
        ],
        floaters: ['4 × 4 board', 'Undo ready'],
        artCaption: 'Board 01',
        artNote: 'Arrows or swipe'
    },

    minesweeper: {
        overline: 'Sweep with care',
        tagline: 'Read the grid. Trust the numbers.',
        intro: 'Read the numbers, flag the mines, and clear the field without a wrong step. The first click is always safe; everything after that is your problem.',
        about: [
            'Minesweeper is a deduction game disguised as a grid of squares. Each number tells you how many mines touch that cell, and every safe reveal narrows the possibilities.',
            'Three difficulties range from a quick nine-by-nine field to a wide expert board. Flag the mines, clear the safe squares, and race the clock for a personal best.'
        ],
        objective: 'Reveal every safe square and flag every mine. Opening a mine ends the field immediately.',
        steps: [
            'Choose Beginner, Intermediate or Expert.',
            'Tap or click a square to reveal it. The first click never hits a mine.',
            'Use the numbers to work out where the mines are.',
            'Switch on flag mode, or right-click, to mark suspected mines.',
            'Clear every safe square to finish and save your time.'
        ],
        tips: [
            'Start in a corner or edge; there are fewer neighbours to account for.',
            'Count flags as you go. A number satisfied by flags is already solved.',
            'If two squares look identical, find the constraint you have not used yet.'
        ],
        controls: [
            { label: 'Reveal', keys: ['Click', 'Tap'] },
            { label: 'Flag', keys: ['Right-click', 'F'] },
            { label: 'Difficulty', keys: ['Buttons'] },
            { label: 'New field', keys: ['Button'] }
        ],
        floaters: ['3 difficulties', 'First click safe'],
        artCaption: 'Field 01',
        artNote: 'Tap, click or flag'
    },

    memory: {
        overline: 'A small test of attention',
        tagline: 'Two cards. One match.',
        intro: 'Flip two cards at a time and pair every symbol. Fewer moves and a quicker clock are the only things that matter.',
        about: [
            'Memory Match is simple until the board fills up. Every card you turn over is information, and every mismatch is a small tax on your move count.',
            'Eight pairs, one clock and a local best for fewest moves. Take your time on the first pass, then let the board do the remembering.'
        ],
        objective: 'Find all eight matching pairs with the fewest moves and the fastest time.',
        steps: [
            'Tap or click a card to flip it face up.',
            'Flip a second card. If the symbols match, the pair stays open.',
            'If they do not match, both cards turn back over.',
            'Clear all eight pairs to finish the round.'
        ],
        tips: [
            'Say the symbol and its position out loud; it sticks better than you think.',
            'On a mismatch, take one extra beat to log both cards before moving on.',
            'Do not chase speed until you can clear the board without guessing.'
        ],
        controls: [
            { label: 'Flip card', keys: ['Click', 'Tap'] },
            { label: 'Restart', keys: ['Button'] },
            { label: 'New game', keys: ['Button'] }
        ],
        floaters: ['8 pairs', 'Best moves saved'],
        artCaption: 'Table 01',
        artNote: 'Tap or click to flip'
    },

    'tic-tac-toe': {
        overline: 'Three in a row',
        tagline: 'Small board. Sharp moves.',
        intro: 'Three in a row against a CPU that does not miss, or a friend on the same screen. Draws are common; wins are earned.',
        about: [
            'Tic Tac Toe is the first strategy game most of us learn, and the one we never quite stop playing. The board is tiny, the rules are instant, and one careless square decides everything.',
            'Play the CPU or pass the device to a friend. Scores and draws are tracked across rounds, so the rematch has something on the line.'
        ],
        objective: 'Place three of your marks in a row — horizontally, vertically or diagonally — before your opponent does.',
        steps: [
            'Choose CPU or two-player mode.',
            'Place your mark on any empty square.',
            'Take turns until one player has three in a row.',
            'If every square fills with no line, the round is a draw.'
        ],
        tips: [
            'Take the centre when you can; it sits on four possible lines.',
            'Block the opponent before building your own line.',
            'Create two threats at once and the win is unavoidable.'
        ],
        controls: [
            { label: 'Place mark', keys: ['Click', 'Tap'] },
            { label: 'Mode', keys: ['CPU', '2P'] },
            { label: 'New round', keys: ['Button'] }
        ],
        floaters: ['CPU or 2P', '3 in a row'],
        artCaption: 'Grid 01',
        artNote: 'Tap a square to play'
    },

    'connect-four': {
        overline: 'Four in a row, no shortcuts',
        tagline: 'Drop. Block. Connect.',
        intro: 'Drop discs, build a line of four, and block your opponent before they beat you to it. A little luck, a lot of looking ahead.',
        about: [
            'Connect Four is a conversation in discs. Every drop changes the board, and the best move is usually the one that answers two threats at once.',
            'Play the CPU or share the screen with a friend. Column previews, win highlights and a running score make every rematch feel decided by the last move.'
        ],
        objective: 'Build a line of four discs in any direction before your opponent. The board has seven columns and six rows.',
        steps: [
            'Choose CPU or two-player mode.',
            'Tap or click a column to drop your disc into the lowest empty slot.',
            'Build a horizontal, vertical or diagonal line of four.',
            'Block your opponent while setting up your own line.'
        ],
        tips: [
            'The centre column gives you the most ways to connect.',
            'Watch for diagonal lines; they are the easiest to miss.',
            'Before you attack, check whether your move gives the opponent a win.'
        ],
        controls: [
            { label: 'Drop disc', keys: ['Click', 'Tap'] },
            { label: 'Mode', keys: ['CPU', '2P'] },
            { label: 'New round', keys: ['Button'] }
        ],
        floaters: ['7 × 6 board', 'Win highlights'],
        artCaption: 'Board 01',
        artNote: 'Tap a column to drop'
    },

    'reaction-time': {
        overline: 'Five rounds, one average',
        tagline: 'Wait for green. Then move.',
        intro: 'Wait for the panel to turn green, then tap or press Space as fast as humanly possible. Five rounds, one average, no excuses.',
        about: [
            'Reaction Time is the rare game that rewards doing nothing. The panel waits a random moment, then turns green; the only question is how quickly you answer.',
            'Five rounds make one average, and tapping early restarts the round. The clock is honest, the green is obvious, and the local best is waiting.'
        ],
        objective: 'Complete five valid rounds and finish with the lowest average reaction time you can manage.',
        steps: [
            'Press Start and wait for the panel to turn green.',
            'The panel waits a random delay. Do not tap early.',
            'The moment it turns green, tap or press Space.',
            'Complete all five rounds to see your average and save a best.'
        ],
        tips: [
            'Relax your hand between rounds; tension slows the first movement.',
            'Focus on the colour change, not the timer or your last score.',
            'One slow round can wreck an average. Treat every round as the first.'
        ],
        controls: [
            { label: 'Start', keys: ['Button', 'Enter'] },
            { label: 'React', keys: ['Tap', 'Space'] },
            { label: 'Early tap', keys: ['Restarts round'] }
        ],
        floaters: ['5 rounds', 'Millisecond timing'],
        artCaption: 'Test 01',
        artNote: 'Tap or press Space'
    },

    'simon-says': {
        overline: 'Follow the sequence',
        tagline: 'Watch. Listen. Repeat.',
        intro: 'Watch the sequence, repeat it, and survive one more colour every round. Four pads, four tones, no room for autopilot.',
        about: [
            'Simon Says is memory with a soundtrack. Each round adds one colour to the sequence, and the only way to survive is to hold the whole pattern in your head while the lights keep moving.',
            'Four pads, four tones and a keyboard shortcut for every pad. The best level is saved locally; the next sequence is always one step longer.'
        ],
        objective: 'Repeat the growing sequence correctly. Every completed round adds one more colour and raises your level.',
        steps: [
            'Press Start and watch the sequence play.',
            'When the pads stop, repeat the pattern in the same order.',
            'Use the pads or keys 1–4.',
            'One wrong pad ends the run. Complete a round to extend the sequence.'
        ],
        tips: [
            'Group the sequence into chunks of three or four instead of individual colours.',
            'Say the colours in your head as they light up.',
            'Keep your fingers on the number keys and your eyes on the pads.'
        ],
        controls: [
            { label: 'Pads', keys: ['Click', 'Tap'] },
            { label: 'Keyboard', keys: ['1', '2', '3', '4'] },
            { label: 'Start', keys: ['Button', 'Enter'] }
        ],
        floaters: ['4 pads', 'Growing sequence'],
        artCaption: 'Sequence 01',
        artNote: 'Pads or keys 1–4'
    },

    'whack-a-mole': {
        overline: 'Thirty seconds of chaos',
        tagline: 'Tap the moles. Leave the bombs.',
        intro: 'Thirty seconds. Nine holes. One mallet. Tap the moles before they duck, and keep your fingers away from anything with a fuse.',
        about: [
            'Whack-a-Mole is pure reflex comedy. The holes pop at random, the moles get quicker, and the bombs start showing up just as you find a rhythm.',
            'Moles are worth ten points and bombs cost fifteen. Nine holes fit comfortably on a phone, and keys 1–9 give desktop players a second way to swing.'
        ],
        objective: 'Score as many points as possible in thirty seconds. Hit moles for ten; avoid bombs, which cost fifteen.',
        steps: [
            'Press Start to begin the thirty-second round.',
            'Tap or click a mole as soon as it pops up.',
            'Do not hit a bomb. They look different for a reason.',
            'The round ends automatically at zero. Your best score is saved.'
        ],
        tips: [
            'Keep your eyes on the whole board, not the last hole that moved.',
            'Bombs appear more often as the clock runs down.',
            'On desktop, keys 1–9 map directly to the nine holes.'
        ],
        controls: [
            { label: 'Whack', keys: ['Click', 'Tap'] },
            { label: 'Keyboard', keys: ['1–9'] },
            { label: 'Start', keys: ['Button', 'Enter'] }
        ],
        floaters: ['30 seconds', '9 holes'],
        artCaption: 'Field 01',
        artNote: 'Tap or keys 1–9'
    },

    'rock-paper-scissors': {
        overline: 'The oldest mind game',
        tagline: 'Three gestures. No mercy.',
        intro: 'Three gestures, endless mind games. Read the house, protect your streak, and settle it the old-fashioned way.',
        about: [
            'Rock Paper Scissors is not really random; it is a tiny psychology experiment with a scoreboard. The house picks, you pick, and one of you has to commit first.',
            'Wins build a streak, draws keep it alive, and losses reset it. Play endless rounds, track the split, and see how long you can stay ahead.'
        ],
        objective: 'Win as many rounds as possible and build the longest winning streak.',
        steps: [
            'Pick rock, paper or scissors.',
            'The house picks at the same time.',
            'Rock beats scissors, scissors beats paper, paper beats rock.',
            'A draw keeps your streak alive. A loss resets it.'
        ],
        tips: [
            'Do not repeat the same gesture three times; the house notices patterns.',
            'After a loss, switch once. After a win, consider staying.',
            'A draw is not a wasted round; it protects the streak.'
        ],
        controls: [
            { label: 'Pick', keys: ['Click', 'Tap'] },
            { label: 'Keyboard', keys: ['1', '2', '3'] },
            { label: 'Reset', keys: ['Button'] }
        ],
        floaters: ['Streak mode', '3 gestures'],
        artCaption: 'Table 01',
        artNote: 'Tap or keys 1–3'
    },

    'neon-rush': {
        overline: 'After-dark velocity',
        tagline: 'Outrun the city lights.',
        intro: 'Pilot a hover-cycle through a neon city at night. Collect energy orbs, dodge plasma barriers, and survive three escalating sectors in a short, sharp 3D run.',
        about: [
            'Neon Rush is a night drive with the safety rails removed. The city scrolls under a hover-cycle that answers instantly, energy orbs pull you across the lanes, and plasma barriers demand a clean line through traffic.',
            'Each sector raises the base speed, tightens the gap between hazards and asks you to hold that line for longer. Three hull points per run mean one bad decision hurts, but it does not end the night outright.'
        ],
        objective: 'Survive all three sectors, collect energy orbs and finish with the highest score you can. A full run clears City Drive, Neon Velocity and Cyber Overdrive in one sitting.',
        steps: [
            'Steer with the left and right keys, or hold the on-screen steering pads.',
            'Collect cyan energy orbs. Every orb adds score and builds your chain.',
            'Dodge the magenta plasma barriers. At least one lane is always open.',
            'Boost to gain speed and score faster, brake to regain control. Survive each sector timer to advance.'
        ],
        tips: [
            'Look at the open lane, not the barrier in front of you. The ship follows your focus.',
            'Orb lines are breadcrumbs: they usually trace the safest way through a gap.',
            'You can lose two hull points and still win. Brake after a hit, let the shield settle, then chase the next orb line.'
        ],
        controls: [
            { label: 'Steer', keys: ['←', '→', 'A', 'D'] },
            { label: 'Boost', keys: ['↑', 'W'] },
            { label: 'Slow down', keys: ['↓', 'S'] },
            { label: 'Pause', keys: ['P', 'Esc'] },
            { label: 'Touch', keys: ['Hold pads'] }
        ],
        floaters: ['3 sectors', '3 hull points'],
        artCaption: 'Night circuit',
        artNote: 'Keys or hold-touch pads'
    }
};
