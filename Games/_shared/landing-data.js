/* ==========================================================================
   Arcade Games Portal — game landing page content
   One entry per game. The shared landing renderer reads from this file so
   every cabinet page has its own words, controls and tips without repeating
   markup across six HTML files.
   ========================================================================== */

window.ARCADE_LANDING = {
    'snow-rally': {
        overline: 'Alpine stage · Cabinet 06',
        layout: 'world-first',
        aboutEyebrow: 'The mountain circuit',
        aboutTitle: 'One lap, five surfaces, eight gates.',
        howEyebrow: 'Reading the road',
        howTitle: 'Match the surface, then thread the gate.',
        howNote: 'Each gate counts as clean only inside the middle 3.1 metres of the road. Snowbanks scrub speed, and frozen-lake ice barely listens to steering — brake earlier than feels natural.',
        tipsEyebrow: 'Driver notes',
        tipsTitle: 'Lines worth following',
        objectiveEyebrow: 'Win condition',
        objectiveTag: '1 lap · 8 gates · 2.02 km',
        touchNote: 'On a phone, hold the Left and Right steering pads and use Go, Brake and Handbrake on the right. Landscape gives the widest view.',
        ctaEyebrow: 'Time Trial · Alpine stage · 2.02 km',
        ctaTitle: 'Beat the mountain before dusk.',
        ctaCopy: 'A 3-2-1 countdown, eight gates and one finish gantry. Best times, clean rally runs and settings stay in this browser.',
        moreTitle: 'Pick your next route.',
        tagline: 'Eight gates. One frozen lake. Beat the mountain.',
        intro: 'Drive a rally hatchback up a 50-metre alpine climb, across a frozen lake and through hairpins that switch from packed snow to glare ice. Time Trial, Checkpoint Rally and Free Drive are all playable in the browser.',
        about: [
            'Snow Rally is a 3D winter rally built around one hand-authored mountain circuit of about 2.02 kilometres. The lap starts in a timber village on tarmac, climbs past pine forest and rock faces on compacted snow, crosses a 260-metre frozen lake and returns through hairpins, fresh powder and slush.',
            'Every surface has its own grip, traction and braking, so the car answers differently from one corner to the next. The custom vehicle model carries slide and drift, lets the handbrake rotate the tail and treats the snowbanks as real boundaries — hit one and you bounce, lose speed and throw up a plume of snow.'
        ],
        objective: 'Cross all eight checkpoint gates and reach the finish gantry. Time Trial adds +3 seconds for any missed gate; Checkpoint Rally starts on a 30-second clock, banks +14 seconds for each clean gate and charges +10 seconds for a miss; Free Drive drops the clock entirely.',
        steps: [
            'Hold W or ↑ to accelerate. S or ↓ brakes first, then reverses once you are nearly stopped.',
            'Steer with A and D or the left and right arrow keys. Steering lock tightens as speed rises, so brake before a hairpin.',
            'Tap Space for the handbrake to swing the tail into a tight corner, then release and let the tyres hook up again.',
            'Thread every checkpoint arch inside the clean window. Gate 04 sits on the frozen lake, where grip drops to a fraction of tarmac.',
            'If you end up facing the wrong way, press R to recover onto the racing line. C cycles camera views and Esc pauses.'
        ],
        tips: [
            'On the frozen lake, lift off early and steer in one smooth arc. The ice rewards patience and punishes a late stab of the brakes.',
            'Use the handbrake for the two hairpins after the lake: turn in, tap Space, then get back on the throttle once the nose points at the exit.',
            'A missed gate costs far more than a cautious entry. If the arch is sliding wide, ease off the ideal line and aim for the middle of the road.'
        ],
        controls: [
            { label: 'Throttle', keys: ['W', '↑'] },
            { label: 'Brake / reverse', keys: ['S', '↓'] },
            { label: 'Steer', keys: ['A', 'D', '←', '→'] },
            { label: 'Handbrake', keys: ['Space'] },
            { label: 'Camera · recover · pause', keys: ['C', 'R', 'Esc'] },
            { label: 'Touch', keys: ['Hold pads'] }
        ],
        artFacts: [{ label: 'Circuit', value: '2.02 km · 8 gates' }, { label: 'Surfaces', value: '5 + deep snow' }],
        artCaption: 'Alpine stage',
        artNote: 'Keys or hold-touch pads'
    },

    'neon-rush': {
        overline: 'After-dark velocity',
        layout: 'action-first',
        aboutEyebrow: 'The night circuit',
        aboutTitle: 'Hold a line through the city.',
        howEyebrow: 'Steering the run',
        howTitle: 'Steer for the next opening.',
        howNote: 'Each sector raises speed and tightens the gaps. Read the lane ahead before you boost.',
        tipsEyebrow: 'Driver notes',
        tipsTitle: 'Lines worth following',
        objectiveEyebrow: 'Win condition',
        objectiveTag: '3 sectors · 3 hull points',
        touchNote: 'On a phone, hold the Left and Right pads to steer and the Boost or Brake pads to change speed.',
        ctaEyebrow: 'City Drive · 35 seconds',
        ctaTitle: 'Chase a cleaner line.',
        ctaCopy: 'City Drive takes 35 seconds. Your best score stays on this device, so there is no sign-up between attempts.',
        moreTitle: 'Pick your next route.',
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
        artFacts: [{ label: 'Progression', value: '3 sectors' }, { label: 'Hull', value: '3 hit points' }],
        artCaption: 'Night circuit',
        artNote: 'Keys or hold-touch pads'
    },

    skybound: {
        overline: 'A platformer in the clouds',
        layout: 'world-first',
        aboutEyebrow: 'The floating isles',
        aboutTitle: 'An island route built around timing.',
        howEyebrow: 'Moving through Skybound',
        howTitle: 'Plan the landing, then jump.',
        howNote: 'Momentum, double jumps and moving platforms matter most; checkpoints preserve progress when a leap misses.',
        tipsEyebrow: 'Landing notes',
        tipsTitle: 'Better landings',
        objectiveEyebrow: 'Win condition',
        objectiveTag: '3 islands · double jump',
        touchNote: 'On a phone, the left thumb moves and the right button jumps — tap it again in mid-air to double jump.',
        ctaEyebrow: 'Cloudstep Landing · first island',
        ctaTitle: 'One more leap, then one more.',
        ctaCopy: 'Cloudstep Landing starts the climb. Each island has a 90-second limit and your best score is saved locally.',
        moreTitle: 'Another world to drop into.',
        tagline: 'Every island is one jump further.',
        intro: 'Leap across floating islands, gather sky crystals and reach the finish portal before the clock runs out. A double jump, moving platforms and generous checkpoints keep the run moving.',
        about: [
            'Skybound is a compact 3D platformer built around momentum. The little courier runs, jumps and double jumps across broken islands hanging over an endless sky, while the camera stays close enough to read every landing.',
            'Each level introduces one new idea — a moving platform, a narrow bridge, a high crystal — then asks you to combine it with the last. Falling costs time, not the run: you return to the last checkpoint and keep climbing.'
        ],
        objective: 'Collect the sky crystals, reach the finish portal and clear all three islands before the countdown ends. Faster clears and full crystal sets produce the best score.',
        steps: [
            'Move with the arrow keys or WASD. The camera follows your heading automatically.',
            'Press Space or the jump button to jump. Press again in mid-air for a double jump.',
            'Gather cyan sky crystals for points. Gold rings are checkpoints; touch them to save your progress.',
            'Enter the glowing portal at the end of each island. Clear three islands to finish the run.'
        ],
        tips: [
            'Run off an edge and jump late: Skybound gives you a short coyote-time window after leaving a platform.',
            'Use the second jump for distance, not height. A flat double jump crosses the widest gaps.',
            'Checkpoints refill the clock slightly. Touching one is always worth the detour.'
        ],
        controls: [
            { label: 'Move', keys: ['←', '→', '↑', '↓', 'WASD'] },
            { label: 'Jump / double jump', keys: ['Space'] },
            { label: 'Look', keys: ['Mouse drag'] },
            { label: 'Pause', keys: ['P', 'Esc'] },
            { label: 'Touch', keys: ['Stick + jump'] }
        ],
        artFacts: [{ label: 'Route', value: '3 islands' }, { label: 'Movement', value: 'Double jump' }],
        artCaption: 'Floating isles',
        artNote: 'Keys, stick or jump button'
    },

    'cyber-maze': {
        overline: 'A timed neon labyrinth',
        layout: 'world-first',
        aboutEyebrow: 'Inside the grid',
        aboutTitle: 'A maze that reveals itself as you move.',
        howEyebrow: 'Reading the labyrinth',
        howTitle: 'Map the route one corridor at a time.',
        howNote: 'Find every key in the current grid before returning to the locked exit; the minimap records explored space.',
        tipsEyebrow: 'Route notes',
        tipsTitle: 'Navigation notes',
        objectiveEyebrow: 'Win condition',
        objectiveTag: '3 grids · 3, 4 and 5 keys',
        touchNote: 'On a phone, use the on-screen D-pad to step tile by tile; the minimap updates as you explore.',
        ctaEyebrow: 'Signal Grid · nine tiles',
        ctaTitle: 'The exit is one route away.',
        ctaCopy: 'Signal Grid starts at nine tiles square with three keys. Best scores stay in this browser.',
        moreTitle: 'A different kind of puzzle.',
        tagline: 'Find the keys. Find the door.',
        intro: 'Navigate a neon labyrinth, collect energy keys, unlock the exit and escape before the timer hits zero. A live minimap keeps the walls honest and sentinels keep you moving.',
        about: [
            'Cyber Maze turns a simple grid into a small act of navigation. Three mazes grow in size and hostility, each one seeded with energy keys, a locked exit and sentinels that patrol the corridors with no regard for your route.',
            'The minimap only draws what you have seen, so the first minute is about committing to a direction. Doors need every key on the level. Touching a sentinel costs five seconds and throws you back to a safe tile — enough to hurt, not enough to end the run.'
        ],
        objective: 'Collect every energy key, reach the exit door and escape all three grids before time runs out. Faster escapes and fewer sentinel hits score higher.',
        steps: [
            'Move tile by tile with the arrow keys, WASD or the on-screen D-pad.',
            'Collect all energy keys on the grid. The HUD shows how many remain.',
            'Find the exit door. It stays locked until the last key is collected.',
            'Watch the minimap for corridors you have already cleared and sentinels in nearby rooms.'
        ],
        tips: [
            'Follow one wall until it opens. Mazes reward consistency more than speed.',
            'Keys sit in dead ends by design. If a corridor stops, you are probably close.',
            'The timer pauses while the game is paused. Read the minimap, then move.'
        ],
        controls: [
            { label: 'Move', keys: ['←', '→', '↑', '↓', 'WASD'] },
            { label: 'Pause', keys: ['P', 'Esc'] },
            { label: 'Touch', keys: ['D-pad'] },
            { label: 'Minimap', keys: ['Live'] }
        ],
        artFacts: [{ label: 'Route', value: '3 grids' }, { label: 'Objective', value: 'Keys unlock the exit' }],
        artCaption: 'Grid infiltration',
        artNote: 'Keys, D-pad or swipe'
    },

    'asteroid-escape': {
        overline: 'Deep-field survival',
        layout: 'action-first',
        aboutEyebrow: 'The deep field',
        aboutTitle: 'Stay in the field as it gets denser.',
        howEyebrow: 'Flying the field',
        howTitle: 'Watch the field, not just one rock.',
        howNote: 'Sectors add speed and density. Near misses reward risk, while hull plates remain limited.',
        tipsEyebrow: 'Field notes',
        tipsTitle: 'Survival notes',
        objectiveEyebrow: 'Win condition',
        objectiveTag: '3 sectors · 3 hull plates',
        touchNote: 'On a phone, use the on-screen stick or drag anywhere in the field to fly.',
        ctaEyebrow: 'Debris Belt · sector 01',
        ctaTitle: 'The field resets. You don’t.',
        ctaCopy: 'Sectors run 40 seconds each across three hull plates. The best score is kept locally, with no account.',
        moreTitle: 'Try another survival run.',
        tagline: 'The field does not stop.',
        intro: 'Pilot a ship through a growing asteroid field. Collect cosmic energy, graze the rocks for bonus points and survive three escalating sectors with three hull plates.',
        about: [
            'Asteroid Escape is a survival dodge game with a visible threat for every direction. Rocks tumble in from the dark, energy cells drift between them, and the ship answers instantly on a flat two-dimensional plane.',
            'The run is divided into three sectors. Each one adds speed and density, then offers a single hull repair for surviving it. Near misses are scored, so the safest line is rarely the highest-scoring one.'
        ],
        objective: 'Survive all three sectors with at least one hull plate intact. Collect energy, graze asteroids for bonus points and keep the ship moving.',
        steps: [
            'Move with the arrow keys or WASD. On touch, use the on-screen stick.',
            'Dodge the asteroids. Smaller rocks are faster and worth more near-miss points.',
            'Collect glowing energy cells to add score and repair a hull plate when the bar is full.',
            'Survive each 40-second sector. The field gets denser every time.'
        ],
        tips: [
            'Move in wide arcs. Short panic taps put you in front of the next rock.',
            'The nearest threat is not always the most dangerous one. Watch the edges of the screen.',
            'Sector breaks repair one hull plate. Saving energy for the break is a valid strategy.'
        ],
        controls: [
            { label: 'Move', keys: ['←', '→', '↑', '↓', 'WASD'] },
            { label: 'Pause', keys: ['P', 'Esc'] },
            { label: 'Touch', keys: ['Drag / stick'] },
            { label: 'Hull', keys: ['3 plates'] }
        ],
        artFacts: [{ label: 'Sectors', value: '3 × 40 seconds' }, { label: 'Hull', value: '3 plates' }],
        artCaption: 'Deep field',
        artNote: 'Keys, stick or drag'
    },

    'gravity-shift': {
        overline: 'Four walls, one ball',
        layout: 'world-first',
        aboutEyebrow: 'The gravity tunnel',
        aboutTitle: 'A tunnel that turns on a single input.',
        howEyebrow: 'Rotating gravity',
        howTitle: 'Read the wall before shifting.',
        howNote: 'The ball moves forward automatically; surface changes are your steering, so look for the next safe wall.',
        tipsEyebrow: 'Tunnel notes',
        tipsTitle: 'Tunnel-reading cues',
        objectiveEyebrow: 'Win condition',
        objectiveTag: '3 tunnels · 4 surfaces',
        touchNote: 'On a phone, tap the ↺ and ↻ buttons to rotate gravity a quarter turn; the ball always rolls forward.',
        ctaEyebrow: 'Low Orbit · tunnel 01',
        ctaTitle: 'Turn the tunnel on its side.',
        ctaCopy: 'A and D rotate gravity, Space turns clockwise, and your best score is kept in this browser.',
        moreTitle: 'Change the physics.',
        tagline: 'Gravity is a suggestion.',
        intro: 'Roll a glowing energy ball through a gravity tunnel. Shift between floor, walls and ceiling to cross gaps, dodge bars and reach the core across three levels.',
        about: [
            'Gravity Shift is a skill course built inside a square tunnel. The ball always rolls forward; the question is which wall it is rolling on. One button rotates gravity a quarter turn, moving the ball to the next surface and opening a different line through the next obstacle.',
            'Each level is assembled from obstacle patterns: missing wall panels, spinning bars, narrow safe lanes and checkpoints. The tunnel remembers your best completion time, so a clean run is worth as much as a long one.'
        ],
        objective: 'Reach the core at the end of each of the three tunnels. Shift surfaces to avoid gaps and bars, pass the checkpoints and finish with the fastest time you can.',
        steps: [
            'The ball rolls forward automatically. Use A/D or the left and right arrows to rotate gravity.',
            'Press Space to rotate clockwise. The ball swings to the next wall of the tunnel.',
            'Avoid gaps in the current wall and glowing bars blocking a lane. A third hit ends the run.',
            'Touch the checkpoint gates to save your position. Reach the core to finish the level.'
        ],
        tips: [
            'Plan one obstacle ahead. The safe wall is usually the one with a clean panel after the gap.',
            'Watch the tunnel floor markings: they preview gaps and bars before they arrive.',
            'Checkpoints restore one hit point. Do not skip them for a faster time.'
        ],
        controls: [
            { label: 'Rotate left', keys: ['A', '←'] },
            { label: 'Rotate right', keys: ['D', '→'] },
            { label: 'Rotate clockwise', keys: ['Space'] },
            { label: 'Pause', keys: ['P', 'Esc'] },
            { label: 'Touch', keys: ['Shift buttons'] }
        ],
        artFacts: [{ label: 'Route', value: '3 tunnels' }, { label: 'Gravity', value: '4 surfaces' }],
        artCaption: 'Core run',
        artNote: 'Keys or shift buttons'
    }
};
