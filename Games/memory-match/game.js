/* ==========================================================================
   Memory Match
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-memory';
    const PAIRS = 8;

    const boardEl = document.getElementById('memoryBoard');
    if (!boardEl) return;

    const els = {
        moves: document.querySelector('[data-moves]'),
        pairs: document.querySelector('[data-pairs]'),
        time: document.querySelector('[data-time]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        newButton: document.querySelector('[data-new]'),
        restart: document.querySelector('[data-restart]'),
        overlay: document.getElementById('memoryOverlay'),
        overlayEyebrow: document.getElementById('memoryOverlayEyebrow'),
        overlayTitle: document.getElementById('memoryOverlayTitle'),
        overlayText: document.getElementById('memoryOverlayText'),
        overlayStats: document.getElementById('memoryOverlayStats'),
        overlayMoves: document.querySelector('[data-overlay-moves]'),
        overlayPairs: document.querySelector('[data-overlay-pairs]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('memoryOverlayHint')
    };

    const BACK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 9v7l8 6 8-6V9l-8-6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8v9M8 11h8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".55"/></svg>';

    const SYMBOLS = [
        {
            name: 'Circle',
            color: '#8ce0a6',
            glow: 'rgba(140, 224, 166, .35)',
            bg: 'linear-gradient(155deg, #1d3a2a, #142a1f)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>'
        },
        {
            name: 'Triangle',
            color: '#ffb072',
            glow: 'rgba(255, 176, 114, .35)',
            bg: 'linear-gradient(155deg, #3d2a1a, #271c12)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 21 19H3L12 4Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 10v4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        },
        {
            name: 'Diamond',
            color: '#98c8ff',
            glow: 'rgba(152, 200, 255, .35)',
            bg: 'linear-gradient(155deg, #172b3f, #101f2e)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 21 12 12 21 3 12 12 3Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 8l4 4-4 4-4-4 4-4Z" fill="currentColor" opacity=".8"/></svg>'
        },
        {
            name: 'Star',
            color: '#ffe36e',
            glow: 'rgba(255, 227, 110, .32)',
            bg: 'linear-gradient(155deg, #383014, #29230f)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2-5.6 3.2 1.3-6.2L3 9.5l6.3-.7L12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
        },
        {
            name: 'Hexagon',
            color: '#d5a6ff',
            glow: 'rgba(213, 166, 255, .35)',
            bg: 'linear-gradient(155deg, #2e1f3d, #20162b)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>'
        },
        {
            name: 'Bolt',
            color: '#ff8a70',
            glow: 'rgba(255, 138, 112, .36)',
            bg: 'linear-gradient(155deg, #3b211b, #28150f)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 5 13.2h5.1L9.6 22 19 10.3h-5.3L13.5 2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
        },
        {
            name: 'Cross',
            color: '#7fe3d2',
            glow: 'rgba(127, 227, 210, .35)',
            bg: 'linear-gradient(155deg, #163531, #0f2522)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
        },
        {
            name: 'Moon',
            color: '#f3c9a0',
            glow: 'rgba(243, 201, 160, .32)',
            bg: 'linear-gradient(155deg, #35291f, #241b14)',
            svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.3A8.2 8.2 0 0 1 9.7 4 8.2 8.2 0 1 0 20 14.3Z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><circle cx="17.4" cy="6.4" r="1" fill="currentColor"/></svg>'
        }
    ];

    const state = {
        deck: [],
        first: null,
        second: null,
        locked: false,
        moves: 0,
        matches: 0,
        running: false,
        over: false,
        startTime: 0,
        elapsed: 0,
        best: A.readBest(BEST_KEY),
        overlayAction: startGame
    };

    let timerId = 0;
    let flipTimer = 0;

    const shuffle = (items) => {
        const result = items.slice();
        for (let i = result.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    };

    const makeDeck = () => shuffle(
        Array.from({ length: PAIRS }, (_, index) => index).flatMap((index) => [index, index])
    );

    const updateHud = () => {
        if (els.moves) els.moves.textContent = String(state.moves);
        if (els.pairs) els.pairs.textContent = `${state.matches} / ${PAIRS}`;
        if (els.time) els.time.textContent = A.formatClock(state.elapsed);
        if (els.overlayMoves) els.overlayMoves.textContent = String(state.moves);
        if (els.overlayPairs) els.overlayPairs.textContent = `${state.matches}/${PAIRS}`;
        if (els.best) els.best.textContent = state.best !== null ? A.formatBest(state.best, 'moves') : '—';
        if (els.bestSide) els.bestSide.textContent = state.best !== null ? A.formatBest(state.best, 'moves') : '—';
    };

    const render = () => {
        boardEl.innerHTML = state.deck.map((symbolIndex, index) => {
            const symbol = SYMBOLS[symbolIndex];
            return `<button class="memory-card" type="button" data-index="${index}" aria-label="Hidden card" style="--card-accent:${symbol.color}40;--card-glow:${symbol.glow};--card-bg:${symbol.bg};--card-ink:${symbol.color}">
                <span class="memory-card__inner">
                    <span class="memory-card__face memory-card__back" aria-hidden="true">${BACK_SVG}</span>
                    <span class="memory-card__face memory-card__front" aria-hidden="true">${symbol.svg}</span>
                </span>
            </button>`;
        }).join('');
    };

    const cardEl = (index) => boardEl.querySelector(`[data-index="${index}"]`);

    const flipCard = (index) => {
        const element = cardEl(index);
        if (!element) return;
        element.classList.add('is-flipped');
        element.setAttribute('aria-label', `${SYMBOLS[state.deck[index]].name} card`);
    };

    const unflipCard = (index) => {
        const element = cardEl(index);
        if (!element) return;
        element.classList.remove('is-flipped');
        element.setAttribute('aria-label', 'Hidden card');
    };

    const startTimer = () => {
        state.startTime = performance.now();
        window.clearInterval(timerId);
        timerId = window.setInterval(() => {
            if (!state.running) return;
            state.elapsed = (performance.now() - state.startTime) / 1000;
            if (els.time) els.time.textContent = A.formatClock(state.elapsed);
        }, 200);
    };

    const stopTimer = () => {
        if (state.startTime) state.elapsed = (performance.now() - state.startTime) / 1000;
        window.clearInterval(timerId);
        timerId = 0;
        if (els.time) els.time.textContent = A.formatClock(state.elapsed);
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

    const resetRound = (reshuffle) => {
        if (reshuffle || !state.deck.length) state.deck = makeDeck();
        state.first = null;
        state.second = null;
        state.locked = false;
        state.moves = 0;
        state.matches = 0;
        state.running = true;
        state.over = false;
        state.startTime = 0;
        state.elapsed = 0;
        window.clearInterval(timerId);
        window.clearTimeout(flipTimer);
        render();
        updateHud();
        hideOverlay();
    };

    function startGame() {
        resetRound(true);
    }

    const showStart = () => {
        state.overlayAction = startGame;
        state.running = false;
        showOverlay({
            eyebrow: 'Puzzle',
            title: 'Find every pair.',
            text: 'Flip two cards at a time. Matching symbols stay face up. Clear all eight pairs in the fewest moves.',
            primary: 'Start game',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const win = () => {
        state.running = false;
        state.over = true;
        stopTimer();
        const result = A.writeBest(BEST_KEY, state.moves, 'min');
        state.best = result.best !== null ? result.best : state.best;
        updateHud();
        state.overlayAction = startGame;
        showOverlay({
            eyebrow: result.isRecord ? 'New personal best' : 'Board cleared',
            title: 'Every pair found.',
            text: `Eight pairs in ${state.moves} moves and ${A.formatClock(state.elapsed)}. ${result.isRecord ? 'That is your new best.' : 'Try to beat it with fewer moves.'}`,
            primary: 'Play again',
            secondary: 'Back to arcade',
            hint: 'Press Enter for a new shuffle',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
        A.vibrate([12, 36, 12, 36, 24]);
    };

    const flip = (index) => {
        if (!state.running || state.locked || state.over) return;
        if (index === state.first || index === state.second) return;
        const element = cardEl(index);
        if (!element || element.classList.contains('is-matched')) return;

        if (!state.startTime) startTimer();

        if (state.first === null) {
            state.first = index;
            flipCard(index);
            A.vibrate(4);
            return;
        }

        state.second = index;
        flipCard(index);
        state.moves += 1;
        updateHud();

        const firstSymbol = state.deck[state.first];
        const secondSymbol = state.deck[state.second];
        const firstIndex = state.first;

        if (firstSymbol === secondSymbol) {
            state.matches += 1;
            state.locked = false;
            const firstElement = cardEl(firstIndex);
            const secondElement = cardEl(index);
            firstElement?.classList.add('is-matched');
            secondElement?.classList.add('is-matched');
            firstElement?.setAttribute('aria-label', `${SYMBOLS[firstSymbol].name} pair matched`);
            secondElement?.setAttribute('aria-label', `${SYMBOLS[secondSymbol].name} pair matched`);
            if (firstElement) firstElement.disabled = true;
            if (secondElement) secondElement.disabled = true;
            state.first = null;
            state.second = null;
            updateHud();
            A.vibrate([8, 26, 8]);
            if (state.matches === PAIRS) {
                window.setTimeout(win, 420);
            }
            return;
        }

        state.locked = true;
        const first = state.first;
        const second = state.second;
        flipTimer = window.setTimeout(() => {
            unflipCard(first);
            unflipCard(second);
            state.first = null;
            state.second = null;
            state.locked = false;
        }, 760);
    };

    boardEl.addEventListener('click', (event) => {
        const card = event.target.closest('[data-index]');
        if (!card) return;
        flip(Number(card.getAttribute('data-index')));
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
        }
    });

    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());
    els.newButton?.addEventListener('click', () => resetRound(true));
    els.restart?.addEventListener('click', () => {
        if (!state.deck.length) {
            resetRound(true);
            return;
        }
        resetRound(false);
    });

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY);
        updateHud();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    state.deck = makeDeck();
    render();
    updateHud();
    showStart();
})();
