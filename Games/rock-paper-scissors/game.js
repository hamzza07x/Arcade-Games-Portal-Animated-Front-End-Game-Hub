/* ==========================================================================
   Rock Paper Scissors
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-rps';
    const CHOICES = ['rock', 'paper', 'scissors'];
    const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
    const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };

    const els = {
        playerChoice: document.querySelector('[data-player-choice]'),
        houseChoice: document.querySelector('[data-house-choice]'),
        result: document.querySelector('[data-result]'),
        wins: document.querySelector('[data-wins]'),
        losses: document.querySelector('[data-losses]'),
        streak: document.querySelector('[data-streak]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        picks: Array.from(document.querySelectorAll('[data-pick]')),
        reset: document.querySelector('[data-reset]'),
        newButton: document.querySelector('[data-new]'),
        overlay: document.getElementById('rpsOverlay'),
        overlayEyebrow: document.getElementById('rpsOverlayEyebrow'),
        overlayTitle: document.getElementById('rpsOverlayTitle'),
        overlayText: document.getElementById('rpsOverlayText'),
        overlayStats: document.getElementById('rpsOverlayStats'),
        overlayWins: document.querySelector('[data-overlay-wins]'),
        overlayBest: document.querySelector('[data-overlay-best]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('rpsOverlayHint')
    };

    if (!els.playerChoice || !els.houseChoice) return;

    const ICONS = {
        rock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12V6.6a1.6 1.6 0 0 1 3.2 0V11m0-5.4a1.6 1.6 0 0 1 3.2 0V11m0-4.4a1.6 1.6 0 0 1 3.2 0v7.1c0 3.4-2.2 5.6-5.5 5.6-2.4 0-3.8-.9-4.9-2.7L4.3 13a1.6 1.6 0 0 1 2.7-1.7L8.5 13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        paper: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 13V5.6a1.55 1.55 0 0 1 3.1 0V10m0-5a1.55 1.55 0 0 1 3.1 0V10m0-3.6a1.55 1.55 0 0 1 3.1 0V14m0-4.5a1.55 1.55 0 0 1 3.1 0v3.9c0 4-2.6 6.4-6.4 6.4-2.7 0-4.3-1.2-5.4-3.3l-2-3.7a1.6 1.6 0 0 1 2.8-1.6l1.7 2.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        scissors: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.4" cy="17.4" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.6" cy="17.4" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.3 15.3 18 4.6M15.7 15.3 6 4.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="m12 9.8 2 2.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
    };

    const state = {
        running: false,
        busy: false,
        wins: 0,
        losses: 0,
        draws: 0,
        streak: 0,
        best: A.readBest(BEST_KEY) || 0,
        history: [],
        overlayAction: startSession
    };

    let revealTimer = 0;
    let settleTimer = 0;

    const resultFor = (player, house) => {
        if (player === house) return 'draw';
        return BEATS[player] === house ? 'win' : 'lose';
    };

    const counterPick = (choice) => COUNTER[choice];
    const verbFor = (winner, loser) => {
        if (winner === 'rock') return 'Rock crushes scissors.';
        if (winner === 'paper') return 'Paper covers rock.';
        return 'Scissors cut paper.';
    };

    const houseChoice = () => {
        if (state.history.length >= 3 && Math.random() < .38) {
            const recent = state.history.slice(-6);
            const counts = { rock: 0, paper: 0, scissors: 0 };
            recent.forEach((choice) => { counts[choice] += 1; });
            let favourite = 'rock';
            for (const choice of CHOICES) {
                if (counts[choice] > counts[favourite]) favourite = choice;
            }
            return counterPick(favourite);
        }
        return CHOICES[Math.floor(Math.random() * CHOICES.length)];
    };

    const updateHud = () => {
        if (els.wins) els.wins.textContent = String(state.wins);
        if (els.losses) els.losses.textContent = String(state.losses);
        if (els.streak) els.streak.textContent = String(state.streak);
        if (els.best) els.best.textContent = state.best > 0 ? String(state.best) : '—';
        if (els.bestSide) els.bestSide.textContent = state.best > 0 ? `${state.best} wins` : '—';
        if (els.overlayWins) els.overlayWins.textContent = String(state.wins);
        if (els.overlayBest) els.overlayBest.textContent = state.best > 0 ? `${state.best} wins` : '—';
    };

    const setResult = (message, outcome) => {
        if (!els.result) return;
        els.result.textContent = message;
        els.result.classList.remove('is-win', 'is-lose', 'is-draw');
        if (outcome) els.result.classList.add(`is-${outcome}`);
    };

    const clearChoices = () => {
        els.playerChoice.innerHTML = '?';
        els.houseChoice.innerHTML = '?';
        els.playerChoice.classList.remove('is-winner', 'is-loser');
        els.houseChoice.classList.remove('is-winner', 'is-loser', 'is-shaking');
    };

    const setPicksEnabled = (enabled) => {
        els.picks.forEach((button) => {
            button.disabled = !enabled;
        });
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

    function startSession() {
        window.clearTimeout(revealTimer);
        window.clearTimeout(settleTimer);
        state.running = true;
        state.busy = false;
        state.wins = 0;
        state.losses = 0;
        state.draws = 0;
        state.streak = 0;
        state.history = [];
        clearChoices();
        setResult('Choose your gesture.', null);
        setPicksEnabled(true);
        hideOverlay();
        updateHud();
        A.vibrate(5);
    }

    const showStart = () => {
        state.overlayAction = startSession;
        state.running = false;
        state.busy = false;
        setPicksEnabled(false);
        clearChoices();
        setResult('Choose your gesture.', null);
        updateHud();
        showOverlay({
            eyebrow: 'Casual',
            title: 'Best of the mind games.',
            text: 'Rock beats scissors. Scissors beat paper. Paper beats rock. Win to build a streak; a draw keeps it alive.',
            primary: 'Start playing',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const recordWin = () => {
        state.wins += 1;
        state.streak += 1;
        if (state.streak > state.best) {
            const result = A.writeBest(BEST_KEY, state.streak);
            state.best = result.best || state.streak;
            if (result.isRecord) A.toast('New streak record');
        }
        updateHud();
    };

    const play = (choice) => {
        if (!state.running || state.busy) return;
        state.busy = true;
        setPicksEnabled(false);
        state.history.push(choice);
        if (state.history.length > 12) state.history.shift();

        const house = houseChoice();
        els.playerChoice.innerHTML = ICONS[choice];
        els.playerChoice.setAttribute('aria-label', `You chose ${choice}`);
        els.houseChoice.innerHTML = '?';
        els.houseChoice.setAttribute('aria-label', 'House is choosing');
        els.playerChoice.classList.remove('is-winner', 'is-loser');
        els.houseChoice.classList.remove('is-winner', 'is-loser');
        els.houseChoice.classList.add('is-shaking');
        setResult('The house is choosing…', null);

        window.clearTimeout(revealTimer);
        revealTimer = window.setTimeout(() => {
            els.houseChoice.classList.remove('is-shaking');
            els.houseChoice.innerHTML = ICONS[house];
            els.houseChoice.setAttribute('aria-label', `House chose ${house}`);
            const outcome = resultFor(choice, house);

            if (outcome === 'win') {
                els.playerChoice.classList.add('is-winner');
                els.houseChoice.classList.add('is-loser');
                setResult(`You win. ${verbFor(choice, house)}`, 'win');
                recordWin();
                A.vibrate([8, 24, 8]);
            } else if (outcome === 'lose') {
                els.playerChoice.classList.add('is-loser');
                els.houseChoice.classList.add('is-winner');
                setResult(`House wins. ${verbFor(house, choice)}`, 'lose');
                state.losses += 1;
                state.streak = 0;
                updateHud();
                A.vibrate(14);
            } else {
                setResult(`Draw. Both chose ${choice}.`, 'draw');
                state.draws += 1;
                updateHud();
                A.vibrate(6);
            }

            state.busy = false;
            setPicksEnabled(true);
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(() => {
                if (state.busy) return;
                els.playerChoice.classList.remove('is-winner', 'is-loser');
                els.houseChoice.classList.remove('is-winner', 'is-loser');
            }, 1600);
        }, 520);
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    els.picks.forEach((button) => {
        button.addEventListener('click', () => {
            play(button.getAttribute('data-pick'));
        });
    });

    const keyMap = {
        '1': 'rock', '2': 'paper', '3': 'scissors',
        r: 'rock', p: 'paper', s: 'scissors'
    };

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
            return;
        }
        if (els.overlay?.classList.contains('is-visible')) return;
        const choice = keyMap[event.key.toLowerCase()];
        if (!choice) return;
        event.preventDefault();
        play(choice);
    });

    const resetScore = () => {
        state.wins = 0;
        state.losses = 0;
        state.draws = 0;
        state.streak = 0;
        state.history = [];
        updateHud();
        setResult('Score reset. Choose your gesture.', null);
        A.toast('Score reset');
    };

    els.reset?.addEventListener('click', resetScore);
    els.newButton?.addEventListener('click', startSession);
    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY) || state.best;
        updateHud();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    updateHud();
    showStart();
})();
