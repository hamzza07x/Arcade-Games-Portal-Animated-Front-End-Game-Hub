/* ==========================================================================
   Simon Says
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-simon';

    const boardEl = document.getElementById('simonBoard');
    if (!boardEl) return;

    const pads = Array.from(boardEl.querySelectorAll('[data-pad]'));
    const els = {
        status: document.querySelector('[data-status]'),
        level: document.querySelector('[data-level]'),
        sequence: document.querySelector('[data-sequence]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        phase: document.querySelector('[data-state]'),
        start: document.querySelector('[data-start]'),
        restart: document.querySelector('[data-restart]'),
        overlay: document.getElementById('simonOverlay'),
        overlayEyebrow: document.getElementById('simonOverlayEyebrow'),
        overlayTitle: document.getElementById('simonOverlayTitle'),
        overlayText: document.getElementById('simonOverlayText'),
        overlayStats: document.getElementById('simonOverlayStats'),
        overlayLevel: document.querySelector('[data-overlay-level]'),
        overlayBest: document.querySelector('[data-overlay-best]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('simonOverlayHint')
    };

    const state = {
        sequence: [],
        inputIndex: 0,
        level: 0,
        phase: 'idle',
        runToken: 0,
        inputLocked: false,
        best: A.readBest(BEST_KEY) || 0,
        overlayAction: startGame
    };

    let audioCtx = null;
    const TONES = [329.63, 261.63, 392, 196];

    const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

    /* ---------------------------------------------------------------------
       Sound
       --------------------------------------------------------------------- */

    const ensureAudio = () => {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        if (!audioCtx) {
            try {
                audioCtx = new Ctor();
            } catch (error) {
                return null;
            }
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    };

    const playTone = (padIndex, duration = .32) => {
        const context = ensureAudio();
        if (!context) return;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = TONES[padIndex] || 330;
        const now = context.currentTime;
        gain.gain.setValueAtTime(.0001, now);
        gain.gain.exponentialRampToValueAtTime(.16, now + .02);
        gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + duration + .03);
    };

    /* ---------------------------------------------------------------------
       UI
       --------------------------------------------------------------------- */

    const setStatus = (message, phase) => {
        if (els.status) els.status.textContent = message;
        if (phase && els.phase) els.phase.textContent = phase;
    };

    const updateHud = () => {
        if (els.level) els.level.textContent = String(Math.max(1, state.level));
        if (els.sequence) els.sequence.textContent = String(Math.max(1, state.sequence.length));
        if (els.best) els.best.textContent = state.best > 0 ? A.formatBest(state.best, 'level') : '—';
        if (els.bestSide) els.bestSide.textContent = state.best > 0 ? A.formatBest(state.best, 'level') : '—';
        if (els.overlayLevel) els.overlayLevel.textContent = String(Math.max(1, state.level));
        if (els.overlayBest) els.overlayBest.textContent = state.best > 0 ? A.formatBest(state.best, 'level') : '—';
    };

    const setLocked = (locked) => {
        state.inputLocked = locked;
        pads.forEach((pad) => {
            pad.disabled = locked;
        });
    };

    const clearLights = () => {
        pads.forEach((pad) => pad.classList.remove('is-lit'));
    };

    const flashPad = async (padIndex, token, duration = 330, withSound = true) => {
        if (token !== state.runToken) return;
        const pad = pads[padIndex];
        if (!pad) return;
        pad.classList.add('is-lit');
        if (withSound) playTone(padIndex, .3);
        await sleep(duration);
        if (token !== state.runToken) {
            pad.classList.remove('is-lit');
            return;
        }
        pad.classList.remove('is-lit');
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
       Game flow
       --------------------------------------------------------------------- */

    const saveBest = () => {
        if (state.level <= 0) return false;
        const result = A.writeBest(BEST_KEY, state.level, 'max');
        if (result.best !== null) state.best = result.best;
        updateHud();
        return result.isRecord;
    };

    async function playSequence(token) {
        state.phase = 'showing';
        setLocked(true);
        setStatus('Watch the sequence…', 'Watch');
        updateHud();
        await sleep(650);
        for (const step of state.sequence) {
            if (token !== state.runToken) return;
            await flashPad(step, token, 340);
            if (token !== state.runToken) return;
            await sleep(150);
        }
        if (token !== state.runToken) return;
        await sleep(220);
        if (token !== state.runToken) return;
        state.phase = 'input';
        state.inputIndex = 0;
        setLocked(false);
        setStatus('Your turn — repeat the sequence.', 'Your turn');
    }

    async function advance(token) {
        state.phase = 'advance';
        setLocked(true);
        setStatus('Sequence cleared. Next colour…', 'Cleared');
        const record = saveBest();
        if (record) A.toast('New best level');
        await sleep(650);
        if (token !== state.runToken) return;
        state.level = state.sequence.length + 1;
        state.sequence.push(Math.floor(Math.random() * 4));
        updateHud();
        await sleep(250);
        if (token !== state.runToken) return;
        playSequence(token);
    }

    const fail = (expected) => {
        state.runToken += 1;
        state.phase = 'over';
        setLocked(true);
        saveBest();
        setStatus('Wrong pad. The run is over.', 'Game over');
        A.vibrate([40, 50, 40]);
        if (pads[expected]) {
            pads[expected].classList.add('is-lit');
            playTone(expected, .5);
            window.setTimeout(() => pads[expected]?.classList.remove('is-lit'), 620);
        }
        state.overlayAction = startGame;
        window.setTimeout(() => {
            if (state.phase !== 'over') return;
            showOverlay({
                eyebrow: 'Run over',
                title: 'One colour too many.',
                text: `You reached level ${Math.max(1, state.level)} with a sequence of ${Math.max(1, state.sequence.length)}. ${
                    state.best > 0 && state.level >= state.best ? 'That ties or sets your best.' : 'The next run starts from one colour.'
                }`,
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
        }, 700);
    };

    function startGame() {
        state.runToken += 1;
        clearLights();
        state.sequence = [Math.floor(Math.random() * 4)];
        state.inputIndex = 0;
        state.level = 1;
        state.phase = 'showing';
        hideOverlay();
        ensureAudio();
        updateHud();
        playSequence(state.runToken);
    }

    const showStart = () => {
        state.overlayAction = startGame;
        state.phase = 'idle';
        setLocked(true);
        setStatus('Press start, then watch the first colour.', 'Ready');
        updateHud();
        showOverlay({
            eyebrow: 'Casual',
            title: 'Follow the lights.',
            text: 'Watch the sequence, then repeat it in the same order. Every round adds one more colour. One wrong pad ends the run.',
            primary: 'Start game',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    const pressPad = (padIndex) => {
        if (state.phase !== 'input' || state.inputLocked) return;
        const expected = state.sequence[state.inputIndex];
        pads[padIndex]?.classList.add('is-lit');
        playTone(padIndex, .22);
        window.setTimeout(() => pads[padIndex]?.classList.remove('is-lit'), 180);
        A.vibrate(4);

        if (padIndex !== expected) {
            fail(expected);
            return;
        }

        state.inputIndex += 1;
        if (state.inputIndex >= state.sequence.length) {
            const token = state.runToken;
            advance(token);
        }
    };

    pads.forEach((pad) => {
        pad.addEventListener('click', () => {
            pressPad(Number(pad.getAttribute('data-pad')));
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
            return;
        }
        if (els.overlay?.classList.contains('is-visible')) return;
        if (!/^[1-4]$/.test(event.key)) return;
        event.preventDefault();
        pressPad(Number(event.key) - 1);
    });

    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());
    els.start?.addEventListener('click', startGame);
    els.restart?.addEventListener('click', startGame);

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY) || state.best;
        updateHud();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && (state.phase === 'showing' || state.phase === 'input')) {
            state.runToken += 1;
            state.phase = 'idle';
            clearLights();
            setLocked(true);
            setStatus('Run paused. Press start to begin again.', 'Ready');
        }
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    updateHud();
    showStart();
})();
