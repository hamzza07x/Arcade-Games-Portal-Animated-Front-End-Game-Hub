/* ==========================================================================
   Whack-a-Mole
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-whack';
    const HOLES = 9;
    const DURATION = 30;

    const grid = document.getElementById('whackGrid');
    if (!grid) return;

    const els = {
        score: document.querySelector('[data-score]'),
        time: document.querySelector('[data-time]'),
        hits: document.querySelector('[data-hits]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        start: document.querySelector('[data-start]'),
        restart: document.querySelector('[data-restart]'),
        stage: document.querySelector('.g-stage'),
        overlay: document.getElementById('whackOverlay'),
        overlayEyebrow: document.getElementById('whackOverlayEyebrow'),
        overlayTitle: document.getElementById('whackOverlayTitle'),
        overlayText: document.getElementById('whackOverlayText'),
        overlayStats: document.getElementById('whackOverlayStats'),
        overlayScore: document.querySelector('[data-overlay-score]'),
        overlayHits: document.querySelector('[data-overlay-hits]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('whackOverlayHint')
    };

    const MOLE_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true">
        <ellipse cx="21" cy="36" rx="11" ry="12" fill="#5c3e2c"/>
        <ellipse cx="79" cy="36" rx="11" ry="12" fill="#5c3e2c"/>
        <ellipse cx="21" cy="36" rx="5.5" ry="6.5" fill="#c98d6d"/>
        <ellipse cx="79" cy="36" rx="5.5" ry="6.5" fill="#c98d6d"/>
        <ellipse cx="50" cy="54" rx="31" ry="31" fill="#8a5f43"/>
        <ellipse cx="50" cy="63" rx="22" ry="18" fill="#d8ac83"/>
        <circle cx="38" cy="45" r="4.4" fill="#241813"/>
        <circle cx="62" cy="45" r="4.4" fill="#241813"/>
        <circle cx="39.5" cy="43.5" r="1.5" fill="#fff" opacity=".8"/>
        <circle cx="63.5" cy="43.5" r="1.5" fill="#fff" opacity=".8"/>
        <ellipse cx="50" cy="56" rx="6.5" ry="5" fill="#3a241a"/>
        <path d="M44 66c2 2.6 10 2.6 12 0" fill="none" stroke="#6b4a35" stroke-width="2" stroke-linecap="round"/>
        <path d="M34 58h-9M36 63l-8 3M66 58h9M64 63l8 3" fill="none" stroke="#c98d6d" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
        <path d="M28 82h44" stroke="#6b4a35" stroke-width="4" stroke-linecap="round" opacity=".4"/>
    </svg>`;

    const BOMB_SVG = `<svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M60 32c6-11 13-13 20-10" fill="none" stroke="#c9b897" stroke-width="5" stroke-linecap="round"/>
        <path d="M80 22c3-4 8-4 9 0 1 4-3 7-7 4" fill="none" stroke="#ffb072" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="50" cy="61" r="29" fill="#252b2a"/>
        <circle cx="50" cy="61" r="29" fill="none" stroke="#0d1211" stroke-width="3"/>
        <ellipse cx="40" cy="49" rx="9" ry="6" fill="#4c5654" opacity=".7" transform="rotate(-28 40 49)"/>
        <rect x="43" y="27" width="14" height="9" rx="2.5" fill="#3a4341"/>
        <circle cx="36" cy="60" r="2.4" fill="#ff8a70"/>
        <path d="M63 68c-4 8-12 11-19 9" fill="none" stroke="#ff8a70" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    </svg>`;

    const state = {
        running: false,
        over: false,
        score: 0,
        hits: 0,
        bombs: 0,
        remaining: DURATION,
        best: A.readBest(BEST_KEY) || 0,
        spawns: 0,
        overlayAction: startGame
    };

    const holes = [];
    let spawnTimer = 0;
    let clockTimer = 0;
    let startTime = 0;
    let lastTick = 0;

    /* ---------------------------------------------------------------------
       Board
       --------------------------------------------------------------------- */

    const buildBoard = () => {
        grid.innerHTML = '';
        for (let index = 0; index < HOLES; index += 1) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'whack-hole';
            button.dataset.hole = String(index);
            button.setAttribute('aria-label', `Hole ${index + 1}: empty. Press key ${index + 1}.`);
            button.innerHTML = `<span class="whack-target" aria-hidden="true"></span><span class="whack-key" aria-hidden="true">${index + 1}</span>`;
            grid.appendChild(button);
            holes.push({
                el: button,
                target: button.querySelector('.whack-target'),
                active: false,
                type: null,
                hideTimer: 0,
                cleanupTimer: 0
            });
        }
    };

    const updateHud = () => {
        if (els.score) els.score.textContent = String(state.score);
        if (els.hits) els.hits.textContent = String(state.hits);
        const displayBest = Math.max(state.best, state.score);
        const bestLabel = displayBest > 0 ? displayBest.toLocaleString('en-US') : '—';
        if (els.best) els.best.textContent = bestLabel;
        if (els.bestSide) els.bestSide.textContent = state.best > 0 ? state.best.toLocaleString('en-US') : '—';
        if (els.time) {
            els.time.textContent = A.formatClock(state.remaining);
            els.time.classList.toggle('is-low', state.remaining <= 5 && state.running);
        }
        if (els.overlayScore) els.overlayScore.textContent = String(state.score);
        if (els.overlayHits) els.overlayHits.textContent = String(state.hits);
    };

    const setStatus = (message) => {
        const target = document.querySelector('[data-status]');
        if (target) target.textContent = message;
    };

    const showOverlay = ({ eyebrow, title, text, primary, secondary, hint, stats }) => {
        if (els.overlayEyebrow) els.overlayEyebrow.textContent = eyebrow;
        if (els.overlayTitle) els.overlayTitle.textContent = title;
        if (els.overlayText) els.overlayText.textContent = text;
        if (els.overlayPrimary) els.overlayPrimary.textContent = primary;
        if (els.overlaySecondary) {
            els.overlaySecondary.hidden = !secondary;
            if (secondary) els.overlaySecondary.textContent = secondary;
        }
        if (els.overlayHint) els.overlayHint.textContent = hint;
        if (els.overlayStats) els.overlayStats.hidden = !stats;
        updateHud();
        els.overlay?.classList.add('is-visible');
        els.overlayPrimary?.focus({ preventScroll: true });
    };

    const hideOverlay = () => els.overlay?.classList.remove('is-visible');

    /* ---------------------------------------------------------------------
       Moles
       --------------------------------------------------------------------- */

    const popLabel = (hole, text, bad) => {
        const label = document.createElement('span');
        label.className = `whack-pop${bad ? ' is-bad' : ''}`;
        label.textContent = text;
        hole.el.appendChild(label);
        window.setTimeout(() => label.remove(), 720);
    };

    const hideHole = (hole) => {
        if (!hole.active) return;
        hole.active = false;
        const wasType = hole.type;
        hole.type = null;
        window.clearTimeout(hole.hideTimer);
        hole.el.classList.remove('is-up');
        hole.el.classList.remove('is-bomb');
        hole.el.setAttribute('aria-label', `Hole ${Number(hole.el.dataset.hole) + 1}: empty. Press key ${Number(hole.el.dataset.hole) + 1}.`);
        window.clearTimeout(hole.cleanupTimer);
        hole.cleanupTimer = window.setTimeout(() => {
            if (!hole.active && !hole.el.classList.contains('is-hit')) hole.target.innerHTML = '';
        }, 260);
        if (wasType === 'bomb') hole.el.classList.remove('is-hit');
    };

    const clearHoles = () => {
        holes.forEach((hole) => {
            window.clearTimeout(hole.hideTimer);
            window.clearTimeout(hole.cleanupTimer);
            hole.active = false;
            hole.type = null;
            hole.el.classList.remove('is-up', 'is-bomb', 'is-hit');
            hole.target.innerHTML = '';
            hole.el.setAttribute('aria-label', `Hole ${Number(hole.el.dataset.hole) + 1}: empty.`);
        });
    };

    const showHole = (hole) => {
        const elapsed = DURATION - state.remaining;
        const bombChance = state.spawns < 4 ? 0 : Math.min(.26, .12 + elapsed * .004);
        const isBomb = Math.random() < bombChance;
        state.spawns += 1;

        window.clearTimeout(hole.cleanupTimer);
        hole.active = true;
        hole.type = isBomb ? 'bomb' : 'mole';
        hole.target.innerHTML = isBomb ? BOMB_SVG : MOLE_SVG;
        hole.el.classList.toggle('is-bomb', isBomb);
        hole.el.classList.remove('is-hit');
        hole.el.setAttribute('aria-label', `Hole ${Number(hole.el.dataset.hole) + 1}: ${isBomb ? 'bomb — avoid' : 'mole — whack'}.`);
        window.requestAnimationFrame(() => {
            hole.el.classList.add('is-up');
        });

        const life = (isBomb ? 1150 : 900) + Math.random() * 420 - Math.min(240, elapsed * 9);
        hole.hideTimer = window.setTimeout(() => hideHole(hole), Math.max(560, life));
    };

    const spawn = () => {
        if (!state.running) return;
        const free = holes.filter((hole) => !hole.active);
        const upCount = holes.filter((hole) => hole.active).length;
        if (free.length && upCount < 3) {
            const hole = free[Math.floor(Math.random() * free.length)];
            showHole(hole);
        }
        const base = Math.max(300, 720 - (DURATION - state.remaining) * 11);
        spawnTimer = window.setTimeout(spawn, base + Math.random() * 260);
    };

    const bumpStage = () => {
        if (!els.stage) return;
        els.stage.classList.remove('is-bumped');
        void els.stage.offsetWidth;
        els.stage.classList.add('is-bumped');
        window.setTimeout(() => els.stage.classList.remove('is-bumped'), 320);
    };

    const whack = (index) => {
        if (!state.running || state.over) return;
        const hole = holes[index];
        if (!hole || !hole.active) return;

        const type = hole.type;
        window.clearTimeout(hole.hideTimer);
        hole.active = false;
        hole.type = null;
        hole.el.classList.add('is-hit');
        hole.el.classList.remove('is-up', 'is-bomb');
        hole.el.setAttribute('aria-label', `Hole ${index + 1}: empty.`);

        if (type === 'mole') {
            state.score += 10;
            state.hits += 1;
            popLabel(hole, '+10', false);
            A.vibrate(8);
        } else {
            state.score = Math.max(0, state.score - 15);
            state.bombs += 1;
            popLabel(hole, '−15', true);
            bumpStage();
            A.vibrate([30, 40, 30]);
        }

        state.spawns = Math.max(1, state.spawns);
        updateHud();

        window.clearTimeout(hole.cleanupTimer);
        hole.cleanupTimer = window.setTimeout(() => {
            hole.el.classList.remove('is-hit');
            hole.target.innerHTML = '';
        }, 300);
    };

    /* ---------------------------------------------------------------------
       Flow
       --------------------------------------------------------------------- */

    const endGame = () => {
        state.running = false;
        state.over = true;
        window.clearTimeout(spawnTimer);
        window.clearInterval(clockTimer);
        spawnTimer = 0;
        clockTimer = 0;
        state.remaining = 0;
        clearHoles();
        const result = A.writeBest(BEST_KEY, state.score);
        state.best = result.best !== null ? result.best : state.best;
        updateHud();
        state.overlayAction = startGame;
        showOverlay({
            eyebrow: result.isRecord ? 'New personal best' : "Time's up",
            title: state.score > 0 ? `${state.score} points.` : 'No points this time.',
            text: `${state.hits} ${state.hits === 1 ? 'mole' : 'moles'} whacked and ${state.bombs} ${state.bombs === 1 ? 'bomb' : 'bombs'} triggered. ${result.isRecord ? 'A new best is saved.' : 'One more run?'}`,
            primary: 'Play again',
            secondary: 'Back to arcade',
            hint: 'Press Enter for another run',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
        if (result.isRecord) A.vibrate([12, 40, 12, 40, 24]);
    };

    const tick = () => {
        if (!state.running) return;
        const now = performance.now();
        state.remaining = Math.max(0, DURATION - (now - startTime) / 1000);
        if (now - lastTick > 120) {
            lastTick = now;
            updateHud();
        }
        if (state.remaining <= 0) {
            endGame();
        }
    };

    function startGame() {
        clearHoles();
        window.clearTimeout(spawnTimer);
        window.clearInterval(clockTimer);
        state.running = true;
        state.over = false;
        state.score = 0;
        state.hits = 0;
        state.bombs = 0;
        state.spawns = 0;
        state.remaining = DURATION;
        startTime = performance.now();
        lastTick = 0;
        hideOverlay();
        updateHud();
        setStatus('Whack the moles. Leave the bombs alone.');
        clockTimer = window.setInterval(tick, 90);
        spawnTimer = window.setTimeout(spawn, 420);
        A.vibrate(6);
    }

    const showStart = () => {
        state.overlayAction = startGame;
        state.running = false;
        state.over = false;
        state.score = 0;
        state.hits = 0;
        state.bombs = 0;
        state.remaining = DURATION;
        updateHud();
        showOverlay({
            eyebrow: 'Casual',
            title: 'Thirty seconds of chaos.',
            text: 'Tap moles for 10 points and leave the bombs alone. The holes pop at random; keep your eyes moving.',
            primary: 'Start game',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    grid.addEventListener('click', (event) => {
        const hole = event.target.closest('[data-hole]');
        if (!hole) return;
        whack(Number(hole.getAttribute('data-hole')));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
            return;
        }
        if (els.overlay?.classList.contains('is-visible')) return;
        if (!/^[1-9]$/.test(event.key)) return;
        event.preventDefault();
        whack(Number(event.key) - 1);
    });

    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());
    els.start?.addEventListener('click', startGame);
    els.restart?.addEventListener('click', startGame);

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY) || state.best;
        updateHud();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && state.running) {
            endGame();
        }
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    buildBoard();
    updateHud();
    showStart();
})();
