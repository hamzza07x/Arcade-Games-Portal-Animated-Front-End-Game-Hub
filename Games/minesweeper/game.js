/* ==========================================================================
   Minesweeper
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const OVERALL_KEY = 'arcade-best-minesweeper';
    const DIFFICULTIES = {
        beginner: { label: 'Beginner', cols: 9, rows: 9, mines: 10 },
        intermediate: { label: 'Intermediate', cols: 16, rows: 16, mines: 40 },
        expert: { label: 'Expert', cols: 30, rows: 16, mines: 99 }
    };

    const boardEl = document.getElementById('mineBoard');
    if (!boardEl) return;

    const els = {
        mines: document.querySelector('[data-mines]'),
        time: document.querySelector('[data-time]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        size: document.querySelector('[data-size]'),
        status: document.querySelector('[data-status]'),
        newButton: document.querySelector('[data-new]'),
        flagMode: document.querySelector('[data-flag-mode]'),
        difficulties: Array.from(document.querySelectorAll('[data-difficulty]')),
        overlay: document.getElementById('mineOverlay'),
        overlayEyebrow: document.getElementById('mineOverlayEyebrow'),
        overlayTitle: document.getElementById('mineOverlayTitle'),
        overlayText: document.getElementById('mineOverlayText'),
        overlayStats: document.getElementById('mineOverlayStats'),
        overlayTime: document.querySelector('[data-overlay-time]'),
        overlayCleared: document.querySelector('[data-overlay-cleared]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('mineOverlayHint')
    };

    const FLAG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4h11l-2 4 2 4H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const MINE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="6.4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 2v4M12 20v2M4 13H1M23 13h-3M5.6 6.6 3.5 4.5M18.4 19.4l2.1 2.1M18.4 6.6l2.1-2.1M5.6 19.4l-2.1 2.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="10" cy="11" r="1.2" fill="currentColor"/></svg>';

    const state = {
        difficulty: 'beginner',
        cells: [],
        cols: 9,
        rows: 9,
        mineCount: 10,
        flags: 0,
        started: false,
        seeded: false,
        running: false,
        over: false,
        won: false,
        startTime: 0,
        elapsed: 0,
        flagMode: false,
        overlayAction: startSweep
    };

    let timerId = 0;
    let pressTimer = 0;
    let longPressFired = false;

    /* ---------------------------------------------------------------------
       Helpers
       --------------------------------------------------------------------- */

    const config = () => DIFFICULTIES[state.difficulty];
    const bestKey = (difficulty = state.difficulty) => `arcade-best-minesweeper-${difficulty}`;
    const indexOf = (row, col) => row * state.cols + col;

    const neighbours = (index) => {
        const row = Math.floor(index / state.cols);
        const col = index % state.cols;
        const result = [];
        for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
                if (!dr && !dc) continue;
                const r = row + dr;
                const c = col + dc;
                if (r < 0 || r >= state.rows || c < 0 || c >= state.cols) continue;
                result.push(indexOf(r, c));
            }
        }
        return result;
    };

    const clearedCells = () => state.cells.filter((cell) => cell.revealed).length;

    const formatClock = (seconds) => A.formatClock(seconds);

    const readDifficultyBest = (difficulty) => A.readBest(bestKey(difficulty));

    const refreshBest = () => {
        const difficultyBest = readDifficultyBest(state.difficulty);
        const overall = A.readBest(OVERALL_KEY);
        const display = overall !== null ? A.formatTime(overall) : '—';
        if (els.best) els.best.textContent = display;
        if (els.bestSide) els.bestSide.textContent = difficultyBest !== null ? A.formatTime(difficultyBest) : '—';
    };

    const setStatus = (message) => {
        if (els.status) els.status.textContent = message;
    };

    const flagCount = () => state.cells.filter((cell) => cell.flagged).length;

    const updateHud = () => {
        if (els.mines) els.mines.textContent = String(Math.max(0, state.mineCount - flagCount()));
        if (els.size) els.size.textContent = `${state.cols}×${state.rows}`;
        if (els.time) els.time.textContent = formatClock(state.elapsed);
        if (els.overlayTime) els.overlayTime.textContent = formatClock(state.elapsed);
        if (els.overlayCleared) {
            const total = state.cols * state.rows - state.mineCount;
            els.overlayCleared.textContent = `${clearedCells()} / ${total}`;
        }
        els.difficulties.forEach((button) => {
            const active = button.getAttribute('data-difficulty') === state.difficulty;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        if (els.flagMode) {
            els.flagMode.setAttribute('aria-pressed', String(state.flagMode));
            els.flagMode.classList.toggle('is-active', state.flagMode);
        }
        refreshBest();
    };

    /* ---------------------------------------------------------------------
       Board construction
       --------------------------------------------------------------------- */

    const render = () => {
        boardEl.style.setProperty('--cols', String(state.cols));
        boardEl.setAttribute('data-difficulty', state.difficulty);
        boardEl.innerHTML = state.cells.map((cell, index) => {
            const classes = ['mine-cell'];
            if (cell.revealed) classes.push('is-revealed');
            if (cell.flagged && !cell.revealed) classes.push('is-flagged');
            if (cell.revealed && cell.mine) classes.push('is-mine');
            if (cell.wrong) classes.push('is-wrong');

            let content = '';
            if (cell.revealed) {
                if (cell.mine) content = MINE_SVG;
                else if (cell.adjacent > 0) content = String(cell.adjacent);
            } else if (cell.flagged) {
                content = FLAG_SVG;
            }

            const label = cell.revealed
                ? (cell.mine ? 'Mine' : cell.adjacent > 0 ? `${cell.adjacent} adjacent mines` : 'Clear square')
                : (cell.flagged ? 'Flagged square' : 'Hidden square');
            const disabled = cell.revealed ? ' disabled' : '';
            const number = cell.revealed && !cell.mine && cell.adjacent > 0 ? ` data-number="${cell.adjacent}"` : '';
            return `<button class="${classes.join(' ')}" type="button" data-index="${index}" role="gridcell" aria-label="${label}"${number}${disabled}>${content}</button>`;
        }).join('');
    };

    const buildEmptyBoard = () => {
        const { cols, rows, mines } = config();
        state.cols = cols;
        state.rows = rows;
        state.mineCount = mines;
        state.cells = Array.from({ length: cols * rows }, () => ({
            mine: false,
            revealed: false,
            flagged: false,
            wrong: false,
            adjacent: 0
        }));
        state.started = true;
        state.seeded = false;
        state.running = true;
        state.over = false;
        state.won = false;
        state.startTime = 0;
        state.elapsed = 0;
        render();
        updateHud();
        setStatus('First click is always safe. Start anywhere.');
    };

    const seedMines = (safeIndex) => {
        const safe = new Set([safeIndex, ...neighbours(safeIndex)]);
        const candidates = state.cells
            .map((cell, index) => (safe.has(index) ? -1 : index))
            .filter((index) => index >= 0);

        for (let i = candidates.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
        }

        candidates.slice(0, state.mineCount).forEach((index) => {
            state.cells[index].mine = true;
        });

        state.cells.forEach((cell, index) => {
            if (cell.mine) return;
            cell.adjacent = neighbours(index).filter((near) => state.cells[near].mine).length;
        });

        state.seeded = true;
    };

    /* ---------------------------------------------------------------------
       Timer
       --------------------------------------------------------------------- */

    const startTimer = () => {
        state.startTime = performance.now();
        window.clearInterval(timerId);
        timerId = window.setInterval(() => {
            if (!state.running) return;
            state.elapsed = (performance.now() - state.startTime) / 1000;
            if (els.time) els.time.textContent = formatClock(state.elapsed);
            if (els.overlayTime) els.overlayTime.textContent = formatClock(state.elapsed);
        }, 200);
    };

    const stopTimer = () => {
        if (state.startTime) {
            state.elapsed = (performance.now() - state.startTime) / 1000;
        }
        window.clearInterval(timerId);
        timerId = 0;
        if (els.time) els.time.textContent = formatClock(state.elapsed);
        if (els.overlayTime) els.overlayTime.textContent = formatClock(state.elapsed);
    };

    /* ---------------------------------------------------------------------
       Overlay
       --------------------------------------------------------------------- */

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

    function showStart() {
        state.overlayAction = startSweep;
        showOverlay({
            eyebrow: `Puzzle · ${config().label}`,
            title: 'Clear the field.',
            text: `${config().cols}×${config().rows} with ${config().mines} mines. Reveal every safe square without opening a mine.`,
            primary: 'Start sweeping',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    }

    function startSweep() {
        buildEmptyBoard();
        hideOverlay();
        boardEl.focus?.({ preventScroll: true });
    }

    /* ---------------------------------------------------------------------
       Game flow
       --------------------------------------------------------------------- */

    const finishWin = () => {
        state.running = false;
        state.over = true;
        state.won = true;
        stopTimer();
        const seconds = Math.max(1, Math.round(state.elapsed));
        const perDifficulty = A.writeBest(bestKey(), seconds, 'min');
        const overall = A.writeBest(OVERALL_KEY, seconds, 'min');
        refreshBest();
        if (perDifficulty.isRecord || overall.isRecord) A.toast('New best time');
        state.cells.forEach((cell) => {
            if (cell.mine) {
                cell.flagged = true;
            }
        });
        state.flags = flagCount();
        render();
        updateHud();
        setStatus(`Field cleared in ${formatClock(seconds)}.`);
        state.overlayAction = startSweep;
        showOverlay({
            eyebrow: perDifficulty.isRecord ? 'New personal best' : 'Field cleared',
            title: 'Every safe square open.',
            text: `${config().label} finished in ${formatClock(seconds)} with ${flagCount()} flags placed.`,
            primary: 'Sweep again',
            secondary: 'Back to arcade',
            hint: 'Press Enter for a new field',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
        A.vibrate([12, 40, 12, 40, 24]);
    };

    const finishLoss = (mineIndex) => {
        state.running = false;
        state.over = true;
        state.won = false;
        stopTimer();
        state.cells.forEach((cell) => {
            if (cell.mine) cell.revealed = true;
            if (cell.flagged && !cell.mine) {
                cell.revealed = true;
                cell.wrong = true;
            }
        });
        if (mineIndex >= 0) state.cells[mineIndex].triggered = true;
        render();
        updateHud();
        setStatus(`Mine opened after ${formatClock(state.elapsed)}. New field?`);
        state.overlayAction = startSweep;
        showOverlay({
            eyebrow: 'Field lost',
            title: 'That one was a mine.',
            text: `${clearedCells()} squares cleared in ${formatClock(state.elapsed)}. Try the same field size again?`,
            primary: 'New field',
            secondary: 'Back to arcade',
            hint: 'Press Enter for a new field',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
        A.vibrate([40, 50, 40]);
    };

    const checkWin = () => {
        const safeCells = state.cells.filter((cell) => !cell.mine);
        if (safeCells.every((cell) => cell.revealed)) finishWin();
    };

    /* ---------------------------------------------------------------------
       Revealing
       --------------------------------------------------------------------- */

    const revealFlood = (startIndex) => {
        const queue = [startIndex];
        const seen = new Set();
        while (queue.length) {
            const index = queue.shift();
            if (seen.has(index)) continue;
            seen.add(index);
            const cell = state.cells[index];
            if (!cell || cell.mine || cell.revealed || cell.flagged) continue;
            cell.revealed = true;
            if (cell.adjacent === 0) {
                neighbours(index).forEach((near) => {
                    const neighbour = state.cells[near];
                    if (neighbour && !neighbour.revealed && !neighbour.flagged && !neighbour.mine) {
                        queue.push(near);
                    }
                });
            }
        }
    };

    const reveal = (index) => {
        const cell = state.cells[index];
        if (!cell || cell.revealed || cell.flagged) return;

        if (!state.seeded) {
            seedMines(index);
            startTimer();
        }

        if (cell.mine) {
            cell.revealed = true;
            finishLoss(index);
            return;
        }

        revealFlood(index);
        render();
        updateHud();
        checkWin();
        if (!state.over) {
            const total = state.cols * state.rows;
            setStatus(`${clearedCells()} of ${total - state.mineCount} safe squares cleared · ${formatClock(state.elapsed)} elapsed`);
        }
    };

    const toggleFlag = (index) => {
        const cell = state.cells[index];
        if (!state.running || !cell || cell.revealed) return;
        if (!cell.flagged && flagCount() >= state.mineCount) {
            A.toast('All mines are already flagged');
            return;
        }
        cell.flagged = !cell.flagged;
        render();
        updateHud();
        setStatus(cell.flagged ? 'Flag placed. Clear the rest with care.' : 'Flag removed.');
        A.vibrate(5);
    };

    const chord = (index) => {
        const cell = state.cells[index];
        if (!cell.revealed || cell.adjacent === 0) return;
        const near = neighbours(index);
        const flagged = near.filter((nearIndex) => state.cells[nearIndex].flagged).length;
        if (flagged !== cell.adjacent) {
            setStatus(`${cell.adjacent} mines touch this square — ${flagged} flagged.`);
            return;
        }
        const hidden = near.filter((nearIndex) => !state.cells[nearIndex].flagged && !state.cells[nearIndex].revealed);
        if (!hidden.length) return;
        const mine = hidden.find((nearIndex) => state.cells[nearIndex].mine);
        if (mine !== undefined) {
            state.cells[mine].revealed = true;
            finishLoss(mine);
            return;
        }
        hidden.forEach((nearIndex) => revealFlood(nearIndex));
        render();
        updateHud();
        checkWin();
        A.vibrate(4);
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    boardEl.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        const target = event.target.closest('[data-index]');
        if (!target || !state.running) return;
        toggleFlag(Number(target.getAttribute('data-index')));
    });

    boardEl.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse') return;
        const target = event.target.closest('[data-index]');
        if (!target || !state.running) return;
        longPressFired = false;
        window.clearTimeout(pressTimer);
        pressTimer = window.setTimeout(() => {
            longPressFired = true;
            toggleFlag(Number(target.getAttribute('data-index')));
            A.vibrate(9);
        }, 420);
    });

    const cancelPress = () => {
        window.clearTimeout(pressTimer);
        pressTimer = 0;
    };

    boardEl.addEventListener('pointerup', cancelPress);
    boardEl.addEventListener('pointercancel', cancelPress);
    boardEl.addEventListener('pointerleave', cancelPress);

    boardEl.addEventListener('click', (event) => {
        const target = event.target.closest('[data-index]');
        if (!target || !state.running) return;
        if (longPressFired) {
            longPressFired = false;
            return;
        }
        const index = Number(target.getAttribute('data-index'));
        const cell = state.cells[index];
        if (state.flagMode && !cell.revealed) {
            toggleFlag(index);
            return;
        }
        if (cell.revealed) {
            chord(index);
            return;
        }
        reveal(index);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
            return;
        }
        if (event.key === 'f' || event.key === 'F') {
            event.preventDefault();
            state.flagMode = !state.flagMode;
            updateHud();
            setStatus(state.flagMode ? 'Flag mode on. Tapping marks flags.' : 'Flag mode off. Tapping reveals squares.');
        }
    });

    els.difficulties.forEach((button) => {
        button.addEventListener('click', () => {
            const difficulty = button.getAttribute('data-difficulty');
            if (!DIFFICULTIES[difficulty] || difficulty === state.difficulty) return;
            state.difficulty = difficulty;
            state.running = false;
            state.over = false;
            state.started = false;
            state.seeded = false;
            state.flags = 0;
            state.elapsed = 0;
            window.clearInterval(timerId);
            buildEmptyBoard();
            state.running = false;
            showStart();
        });
    });

    els.flagMode?.addEventListener('click', () => {
        state.flagMode = !state.flagMode;
        updateHud();
        setStatus(state.flagMode ? 'Flag mode on. Tapping marks flags.' : 'Flag mode off. Tapping reveals squares.');
    });

    els.newButton?.addEventListener('click', startSweep);
    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());

    window.addEventListener('pageshow', () => {
        refreshBest();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    buildEmptyBoard();
    state.running = false;
    updateHud();
    render();
    showStart();
})();
