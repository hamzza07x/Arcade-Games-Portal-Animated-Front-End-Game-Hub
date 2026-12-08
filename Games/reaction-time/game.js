/* ==========================================================================
   Reaction Time
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-reaction';
    const ROUNDS = 5;

    const pad = document.getElementById('reactionPad');
    if (!pad) return;

    const els = {
        padTitle: document.querySelector('[data-pad-title]'),
        padHint: document.querySelector('[data-pad-hint]'),
        round: document.querySelector('[data-round]'),
        last: document.querySelector('[data-last]'),
        average: document.querySelector('[data-average]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        start: document.querySelector('[data-start]'),
        restart: document.querySelector('[data-restart]'),
        overlay: document.getElementById('reactionOverlay'),
        overlayEyebrow: document.getElementById('reactionOverlayEyebrow'),
        overlayTitle: document.getElementById('reactionOverlayTitle'),
        overlayText: document.getElementById('reactionOverlayText'),
        overlayStats: document.getElementById('reactionOverlayStats'),
        overlayAverage: document.querySelector('[data-overlay-average]'),
        overlayFastest: document.querySelector('[data-overlay-fastest]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('reactionOverlayHint')
    };

    const state = {
        phase: 'idle',
        times: [],
        lastTime: null,
        readyAt: 0,
        best: A.readBest(BEST_KEY),
        overlayAction: startTest
    };

    let padTimer = 0;
    let nextTimer = 0;
    let restartPending = false;

    const roundNumber = () => Math.min(ROUNDS, state.times.length + 1);

    const average = () => {
        if (!state.times.length) return null;
        return state.times.reduce((sum, time) => sum + time, 0) / state.times.length;
    };

    const ms = (value) => value === null || value === undefined ? '—' : `${Math.round(value)} ms`;

    const setPad = (stateName, title, hint) => {
        state.phase = stateName;
        pad.dataset.state = stateName;
        if (els.padTitle) els.padTitle.textContent = title;
        if (els.padHint) els.padHint.textContent = hint;
        const label = stateName === 'ready'
            ? 'Green. Tap now.'
            : stateName === 'waiting'
                ? 'Waiting for green.'
                : stateName === 'early'
                    ? 'Too soon. Wait for green.'
                    : 'Reaction pad.';
        pad.setAttribute('aria-label', label);
    };

    const updateHud = () => {
        const roundLabel = state.phase === 'done'
            ? `${ROUNDS} / ${ROUNDS}`
            : `${roundNumber()} / ${ROUNDS}`;
        if (els.round) els.round.textContent = roundLabel;
        if (els.last) els.last.textContent = ms(state.lastTime);
        if (els.average) els.average.textContent = ms(average());
        if (els.best) els.best.textContent = ms(state.best);
        if (els.bestSide) els.bestSide.textContent = ms(state.best);
        if (els.overlayAverage) els.overlayAverage.textContent = ms(average());
        if (els.overlayFastest) els.overlayFastest.textContent = ms(state.times.length ? Math.min(...state.times) : null);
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

    const clearTimers = () => {
        window.clearTimeout(padTimer);
        window.clearTimeout(nextTimer);
        padTimer = 0;
        nextTimer = 0;
    };

    const beginRound = () => {
        clearTimers();
        setPad('waiting', 'Wait…', 'The panel will turn green. Do not tap yet.');
        updateHud();
        const delay = 1300 + Math.random() * 2400;
        padTimer = window.setTimeout(() => {
            if (state.phase !== 'waiting') return;
            state.readyAt = performance.now();
            setPad('ready', 'Tap!', 'Green means go — as fast as you can.');
            updateHud();
            A.vibrate(10);
        }, delay);
    };

    function startTest() {
        clearTimers();
        state.times = [];
        state.lastTime = null;
        state.phase = 'idle';
        hideOverlay();
        updateHud();
        beginRound();
    }

    const showStart = () => {
        state.overlayAction = startTest;
        state.phase = 'idle';
        setPad('idle', 'Wait for green.', 'Start the test, then tap the moment the panel turns green.');
        updateHud();
        showOverlay({
            eyebrow: 'Casual',
            title: 'Wait for green.',
            text: 'Five rounds. The panel waits a random moment, then turns green. Tap or press Space as fast as you can. Tapping early restarts the round.',
            primary: 'Start test',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const finishTest = () => {
        clearTimers();
        setPad('done', 'Test complete.', 'Five rounds in the books. Start again to chase a better average.');
        state.phase = 'done';
        const avg = Math.round(average());
        const result = A.writeBest(BEST_KEY, avg, 'min');
        state.best = result.best !== null ? result.best : state.best;
        updateHud();
        state.overlayAction = startTest;
        showOverlay({
            eyebrow: result.isRecord ? 'New personal best' : 'Test complete',
            title: `${avg} ms average.`,
            text: `Five rounds, fastest ${ms(Math.min(...state.times))}. ${result.isRecord ? 'A new personal best is saved.' : 'Start another test to chase it down.'}`,
            primary: 'Test again',
            secondary: 'Back to arcade',
            hint: 'Press Enter for another test',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
        if (result.isRecord) A.vibrate([12, 30, 12, 30, 24]);
    };

    const handlePad = () => {
        if (state.phase === 'waiting') {
            clearTimers();
            setPad('early', 'Too soon.', 'Wait for green. The round restarts now.');
            A.vibrate([30, 40, 30]);
            nextTimer = window.setTimeout(() => {
                if (state.phase !== 'early') return;
                beginRound();
            }, 1100);
            return;
        }

        if (state.phase !== 'ready') return;

        clearTimers();
        const time = performance.now() - state.readyAt;
        state.times.push(time);
        state.lastTime = time;
        setPad('result', `${Math.round(time)} ms`, time < 200 ? 'Sharp. That was quick.' : time < 300 ? 'Solid reaction. Keep it consistent.' : 'A little slow — reset and focus on the green.');
        updateHud();
        A.vibrate(time < 220 ? [8, 24, 8] : 8);

        const finished = state.times.length >= ROUNDS;
        nextTimer = window.setTimeout(() => {
            if (finished) {
                finishTest();
            } else {
                beginRound();
            }
        }, 1150);
    };

    pad.addEventListener('click', handlePad);

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
            return;
        }
        if (event.code === 'Space') {
            if (event.target.closest?.('button')) return;
            event.preventDefault();
            if (!els.overlay?.classList.contains('is-visible')) handlePad();
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && (state.phase === 'waiting' || state.phase === 'ready')) {
            clearTimers();
            restartPending = true;
        } else if (!document.hidden && restartPending) {
            restartPending = false;
            beginRound();
        }
    });

    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());
    els.start?.addEventListener('click', startTest);
    els.restart?.addEventListener('click', startTest);

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY);
        updateHud();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    updateHud();
    showStart();
})();
