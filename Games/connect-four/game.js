/* ==========================================================================
   Connect Four
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-wins-connect-four';
    const ROWS = 6;
    const COLS = 7;
    const CENTRE = 3;

    const boardEl = document.getElementById('cfBoard');
    if (!boardEl) return;

    const els = {
        status: document.querySelector('[data-status]'),
        youLabel: document.querySelector('[data-you-label]'),
        cpuLabel: document.querySelector('[data-cpu-label]'),
        youWins: document.querySelector('[data-you-wins]'),
        cpuWins: document.querySelector('[data-cpu-wins]'),
        draws: document.querySelector('[data-draws]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        modes: Array.from(document.querySelectorAll('[data-mode]')),
        newButton: document.querySelector('[data-new]'),
        reset: document.querySelector('[data-reset]'),
        overlay: document.getElementById('cfOverlay'),
        overlayEyebrow: document.getElementById('cfOverlayEyebrow'),
        overlayTitle: document.getElementById('cfOverlayTitle'),
        overlayText: document.getElementById('cfOverlayText'),
        overlayStats: document.getElementById('cfOverlayStats'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('cfOverlayHint')
    };

    const state = {
        mode: 'cpu',
        board: [],
        current: 'X',
        active: false,
        over: false,
        winning: new Set(),
        session: { you: 0, cpu: 0, draws: 0 },
        best: A.readBest(BEST_KEY) || 0,
        overlayAction: startMatch
    };

    let cpuTimer = 0;
    let resultTimer = 0;

    const youLabel = () => state.mode === 'cpu' ? 'You' : 'Player 1';
    const opponentLabel = () => state.mode === 'cpu' ? 'CPU' : 'Player 2';

    const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));

    const dropRow = (board, col) => {
        for (let row = ROWS - 1; row >= 0; row -= 1) {
            if (!board[row][col]) return row;
        }
        return -1;
    };

    const validColumns = (board) => {
        const result = [];
        for (let col = 0; col < COLS; col += 1) {
            if (!board[0][col]) result.push(col);
        }
        return result;
    };

    /* ---------------------------------------------------------------------
       Win detection
       --------------------------------------------------------------------- */

    const winningCells = (board, row, col) => {
        const mark = board[row][col];
        if (!mark) return null;
        const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (const [dr, dc] of directions) {
            const cells = [[row, col]];
            for (const sign of [1, -1]) {
                let r = row + dr * sign;
                let c = col + dc * sign;
                while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === mark) {
                    cells.push([r, c]);
                    r += dr * sign;
                    c += dc * sign;
                }
            }
            if (cells.length >= 4) return cells;
        }
        return null;
    };

    const hasWin = (board, mark) => {
        for (let row = 0; row < ROWS; row += 1) {
            for (let col = 0; col < COLS; col += 1) {
                if (board[row][col] !== mark) continue;
                const cells = winningCells(board, row, col);
                if (cells) return cells;
            }
        }
        return null;
    };

    /* ---------------------------------------------------------------------
       CPU
       --------------------------------------------------------------------- */

    const scoreWindows = (board, mark) => {
        let score = 0;
        const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
        for (let row = 0; row < ROWS; row += 1) {
            for (let col = 0; col < COLS; col += 1) {
                for (const [dr, dc] of directions) {
                    const endRow = row + dr * 3;
                    const endCol = col + dc * 3;
                    if (endRow < 0 || endRow >= ROWS || endCol < 0 || endCol >= COLS) continue;
                    let own = 0;
                    let empty = 0;
                    let blocked = false;
                    for (let step = 0; step < 4; step += 1) {
                        const value = board[row + dr * step][col + dc * step];
                        if (value === mark) own += 1;
                        else if (!value) empty += 1;
                        else {
                            blocked = true;
                            break;
                        }
                    }
                    if (blocked || own === 0) continue;
                    score += own === 3 ? 60 : own === 2 ? 12 : 3;
                    if (empty) score += 1;
                }
            }
        }
        for (let row = 0; row < ROWS; row += 1) {
            if (board[row][CENTRE] === mark) score += 6;
        }
        return score;
    };

    const simulateDrop = (board, col, mark) => {
        const row = dropRow(board, col);
        if (row < 0) return null;
        const copy = board.map((line) => line.slice());
        copy[row][col] = mark;
        return { board: copy, row };
    };

    const chooseCpuColumn = (board) => {
        const columns = validColumns(board);
        if (!columns.length) return -1;

        for (const col of columns) {
            const result = simulateDrop(board, col, 'O');
            if (result && hasWin(result.board, 'O')) return col;
        }

        for (const col of columns) {
            const result = simulateDrop(board, col, 'X');
            if (result && hasWin(result.board, 'X')) return col;
        }

        let bestScore = -Infinity;
        let bestCols = [];
        for (const col of columns) {
            const result = simulateDrop(board, col, 'O');
            if (!result) continue;
            let score = (3 - Math.abs(col - CENTRE)) * 9;
            score += scoreWindows(result.board, 'O') * 1.05;
            score -= scoreWindows(result.board, 'X') * 1.15;
            score += Math.random() * 3;

            for (const reply of validColumns(result.board)) {
                const opponent = simulateDrop(result.board, reply, 'X');
                if (opponent && hasWin(opponent.board, 'X')) {
                    score -= 400;
                    break;
                }
            }

            if (score > bestScore) {
                bestScore = score;
                bestCols = [col];
            } else if (mathClose(score, bestScore)) {
                bestCols.push(col);
            }
        }

        return bestCols[Math.floor(Math.random() * bestCols.length)];
    };

    const mathClose = (a, b) => Math.abs(a - b) < .0001;

    /* ---------------------------------------------------------------------
       Rendering
       --------------------------------------------------------------------- */

    const buildBoard = () => {
        boardEl.innerHTML = '';
        for (let row = 0; row < ROWS; row += 1) {
            for (let col = 0; col < COLS; col += 1) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'cf-cell';
                button.dataset.row = String(row);
                button.dataset.col = String(col);
                button.setAttribute('role', 'gridcell');
                button.setAttribute('aria-label', `Column ${col + 1}, row ${row + 1}: empty`);
                boardEl.appendChild(button);
            }
        }
    };

    const cellEl = (row, col) => boardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);

    const refresh = () => {
        for (let row = 0; row < ROWS; row += 1) {
            for (let col = 0; col < COLS; col += 1) {
                const element = cellEl(row, col);
                if (!element) continue;
                const mark = state.board[row][col];
                const key = `${row}-${col}`;
                const winning = state.winning.has(key);
                element.classList.toggle('is-winning', winning);
                if (mark) {
                    if (element.dataset.mark !== mark) {
                        element.dataset.mark = mark;
                        element.innerHTML = '<span class="cf-disc"></span>';
                    }
                    element.disabled = true;
                    element.setAttribute('aria-label', `Column ${col + 1}, row ${row + 1}: ${mark}`);
                } else {
                    delete element.dataset.mark;
                    element.innerHTML = '';
                    element.disabled = !state.active;
                    element.setAttribute('aria-label', `Column ${col + 1}, row ${row + 1}: empty`);
                }
                if (state.active && !mark) element.disabled = false;
            }
        }
    };

    const renderOverlayStats = () => {
        if (!els.overlayStats) return;
        els.overlayStats.innerHTML = `
            <span>${youLabel()}<strong>${state.session.you}</strong></span>
            <span>${opponentLabel()}<strong>${state.session.cpu}</strong></span>
            <span>Draws<strong>${state.session.draws}</strong></span>
        `;
    };

    const updateHud = () => {
        if (els.youLabel) els.youLabel.textContent = youLabel();
        if (els.cpuLabel) els.cpuLabel.textContent = opponentLabel();
        if (els.youWins) els.youWins.textContent = String(state.session.you);
        if (els.cpuWins) els.cpuWins.textContent = String(state.session.cpu);
        if (els.draws) els.draws.textContent = String(state.session.draws);
        if (els.best) els.best.textContent = state.best > 0 ? `${state.best}` : '—';
        if (els.bestSide) els.bestSide.textContent = state.best > 0 ? `${state.best} wins` : '—';
        els.modes.forEach((button) => {
            const active = button.getAttribute('data-mode') === state.mode;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        renderOverlayStats();
    };

    const setStatus = (message) => {
        if (els.status) els.status.textContent = message;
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
       Flow
       --------------------------------------------------------------------- */

    function startRound() {
        window.clearTimeout(cpuTimer);
        window.clearTimeout(resultTimer);
        state.board = emptyBoard();
        state.current = 'X';
        state.active = true;
        state.over = false;
        state.winning = new Set();
        hideOverlay();
        refresh();
        setStatus(state.mode === 'cpu' ? 'Your move. You are the warm discs.' : 'Player 1 to move. Warm discs go first.');
        A.vibrate(5);
    }

    function startMatch() {
        state.session = { you: 0, cpu: 0, draws: 0 };
        updateHud();
        startRound();
    }

    const showStart = () => {
        state.overlayAction = startMatch;
        state.active = false;
        state.over = true;
        refresh();
        updateHud();
        showOverlay({
            eyebrow: 'Strategy',
            title: 'Four in a row.',
            text: state.mode === 'cpu'
                ? 'You are the warm discs and move first. Drop into any column, build a line of four, and keep the CPU from doing the same.'
                : 'Player 1 has the warm discs and moves first. Pass the device after every drop.',
            primary: 'Start match',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const finishRound = (result) => {
        state.active = false;
        state.over = true;
        let title;
        let text;
        let eyebrow = 'Round complete';
        let record = false;

        if (result === 'draw') {
            state.session.draws += 1;
            title = 'Board full.';
            text = 'No line of four for either side. Reset the board and settle it again.';
            setStatus('Draw. The board is full.');
        } else if (result === 'X') {
            state.session.you += 1;
            eyebrow = 'Round won';
            title = state.mode === 'cpu' ? 'You connect four.' : 'Player 1 connects four.';
            text = 'A clean line of four. Keep the run going.';
            setStatus(`${state.mode === 'cpu' ? 'You win' : 'Player 1 wins'} this round.`);
            A.vibrate([10, 30, 10, 30, 20]);
        } else {
            state.session.cpu += 1;
            eyebrow = 'Round lost';
            title = state.mode === 'cpu' ? 'CPU connects four.' : 'Player 2 connects four.';
            text = 'The other side found the line. The next round is yours to take.';
            setStatus(`${state.mode === 'cpu' ? 'CPU wins' : 'Player 2 wins'} this round.`);
            if (state.mode === 'cpu') {
                const resultBest = A.writeBest(BEST_KEY, state.best + 1);
                state.best = resultBest.best || state.best;
                record = resultBest.isRecord;
                if (record) A.toast('New CPU win record');
            }
        }

        updateHud();
        refresh();
        state.overlayAction = startRound;
        showOverlay({
            eyebrow,
            title,
            text,
            primary: 'Next round',
            secondary: 'Back to arcade',
            hint: 'Press Enter for another round',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
    };

    const resolveBoard = () => {
        const xWin = hasWin(state.board, 'X');
        const oWin = hasWin(state.board, 'O');
        if (xWin) {
            state.winning = new Set(xWin.map(([row, col]) => `${row}-${col}`));
            window.clearTimeout(resultTimer);
            resultTimer = window.setTimeout(() => finishRound('X'), 500);
            return true;
        }
        if (oWin) {
            state.winning = new Set(oWin.map(([row, col]) => `${row}-${col}`));
            window.clearTimeout(resultTimer);
            resultTimer = window.setTimeout(() => finishRound('O'), 500);
            return true;
        }
        if (validColumns(state.board).length === 0) {
            window.clearTimeout(resultTimer);
            resultTimer = window.setTimeout(() => finishRound('draw'), 400);
            return true;
        }
        return false;
    };

    /* ---------------------------------------------------------------------
       Moves
       --------------------------------------------------------------------- */

    const drop = (col, mark) => {
        const row = dropRow(state.board, col);
        if (row < 0) return false;
        state.board[row][col] = mark;
        state.winning = new Set();
        refresh();
        A.vibrate(6);
        return true;
    };

    const cpuMove = () => {
        if (!state.active || state.over || state.mode !== 'cpu' || state.current !== 'O') return;
        const col = chooseCpuColumn(state.board);
        if (col < 0) return;
        drop(col, 'O');
        if (resolveBoard()) return;
        state.current = 'X';
        setStatus('Your move. The CPU is watching the centre.');
    };

    const play = (col) => {
        if (!state.active || state.over) return false;
        if (state.mode === 'cpu' && state.current !== 'X') return false;
        if (dropRow(state.board, col) < 0) return false;

        const mark = state.current;
        drop(col, mark);
        if (resolveBoard()) return true;

        if (state.mode === 'cpu') {
            state.current = 'O';
            setStatus('CPU is thinking…');
            window.clearTimeout(cpuTimer);
            cpuTimer = window.setTimeout(cpuMove, 380);
        } else {
            state.current = mark === 'X' ? 'O' : 'X';
            setStatus(`Player ${state.current === 'X' ? 1 : 2} to move. ${state.current === 'X' ? 'Warm' : 'Green'} discs.`);
        }
        return true;
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    boardEl.addEventListener('click', (event) => {
        const cell = event.target.closest('[data-col]');
        if (!cell) return;
        play(Number(cell.getAttribute('data-col')));
    });

    els.modes.forEach((button) => {
        button.addEventListener('click', () => {
            const mode = button.getAttribute('data-mode');
            if (!mode || mode === state.mode) return;
            window.clearTimeout(cpuTimer);
            window.clearTimeout(resultTimer);
            state.mode = mode;
            state.session = { you: 0, cpu: 0, draws: 0 };
            state.board = emptyBoard();
            state.winning = new Set();
            updateHud();
            showStart();
        });
    });

    els.newButton?.addEventListener('click', startRound);
    els.reset?.addEventListener('click', () => {
        state.session = { you: 0, cpu: 0, draws: 0 };
        updateHud();
        A.toast('Session score reset');
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            state.overlayAction();
        }
    });

    els.overlayPrimary?.addEventListener('click', () => state.overlayAction());

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY) || state.best;
        updateHud();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    state.board = emptyBoard();
    buildBoard();
    refresh();
    updateHud();
    showStart();
})();
