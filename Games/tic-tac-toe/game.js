/* ==========================================================================
   Tic Tac Toe
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-wins-tic-tac-toe';
    const LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    const boardEl = document.getElementById('tttBoard');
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
        overlay: document.getElementById('tttOverlay'),
        overlayEyebrow: document.getElementById('tttOverlayEyebrow'),
        overlayTitle: document.getElementById('tttOverlayTitle'),
        overlayText: document.getElementById('tttOverlayText'),
        overlayStats: document.getElementById('tttOverlayStats'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('tttOverlayHint')
    };

    const state = {
        mode: 'cpu',
        board: Array(9).fill(null),
        current: 'X',
        active: false,
        over: false,
        winningLine: null,
        session: { you: 0, cpu: 0, draws: 0 },
        best: A.readBest(BEST_KEY) || 0,
        overlayAction: startMatch
    };

    let cpuTimer = 0;
    let resultTimer = 0;
    const memo = new Map();

    const youLabel = () => state.mode === 'cpu' ? 'You' : 'Player 1';
    const opponentLabel = () => state.mode === 'cpu' ? 'CPU' : 'Player 2';

    /* ---------------------------------------------------------------------
       Rules and CPU
       --------------------------------------------------------------------- */

    const winner = (board) => {
        for (const line of LINES) {
            const [a, b, c] = line;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return { mark: board[a], line };
            }
        }
        return null;
    };

    const full = (board) => board.every(Boolean);

    const minimax = (board, player, depth) => {
        const key = `${board.join('')}|${player}|${depth}`;
        if (memo.has(key)) return memo.get(key);

        const result = winner(board);
        let score;
        if (result) {
            score = result.mark === 'O' ? 10 - depth : depth - 10;
        } else if (full(board)) {
            score = 0;
        } else if (player === 'O') {
            score = -Infinity;
            for (let index = 0; index < 9; index += 1) {
                if (board[index]) continue;
                board[index] = 'O';
                score = Math.max(score, minimax(board, 'X', depth + 1));
                board[index] = null;
            }
        } else {
            score = Infinity;
            for (let index = 0; index < 9; index += 1) {
                if (board[index]) continue;
                board[index] = 'X';
                score = Math.min(score, minimax(board, 'O', depth + 1));
                board[index] = null;
            }
        }

        memo.set(key, score);
        return score;
    };

    const bestMove = (board) => {
        let bestScore = -Infinity;
        const choices = [];
        for (let index = 0; index < 9; index += 1) {
            if (board[index]) continue;
            board[index] = 'O';
            const score = minimax(board, 'X', 0);
            board[index] = null;
            if (score > bestScore) {
                bestScore = score;
                choices.length = 0;
                choices.push(index);
            } else if (score === bestScore) {
                choices.push(index);
            }
        }
        return choices[Math.floor(Math.random() * choices.length)];
    };

    /* ---------------------------------------------------------------------
       Rendering
       --------------------------------------------------------------------- */

    const renderBoard = () => {
        boardEl.innerHTML = state.board.map((mark, index) => {
            const winning = state.winningLine?.includes(index);
            const disabled = !state.active || Boolean(mark);
            const label = mark ? `${mark} in cell ${index + 1}` : `Empty cell ${index + 1}`;
            return `<button class="ttt-cell${winning ? ' is-winning' : ''}" type="button" data-index="${index}" role="gridcell" aria-label="${label}"${mark ? ` data-mark="${mark}"` : ''}${disabled ? ' disabled' : ''}>${mark || ''}</button>`;
        }).join('');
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
       Game flow
       --------------------------------------------------------------------- */

    function startRound() {
        window.clearTimeout(cpuTimer);
        window.clearTimeout(resultTimer);
        state.board = Array(9).fill(null);
        state.current = 'X';
        state.active = true;
        state.over = false;
        state.winningLine = null;
        hideOverlay();
        renderBoard();
        setStatus(state.mode === 'cpu' ? 'Your move. You are X.' : 'Player 1 to move. X goes first.');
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
        renderBoard();
        updateHud();
        showOverlay({
            eyebrow: 'Strategy',
            title: 'Three in a row.',
            text: state.mode === 'cpu'
                ? 'You are X and move first. The CPU plays a perfect game — a draw is a result worth taking.'
                : 'Player 1 is X and moves first. Pass the device after every move.',
            primary: 'Start match',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const finishRound = (result) => {
        state.active = false;
        state.over = true;
        const line = result === 'draw' ? null : winner(state.board);
        state.winningLine = line ? line.line : null;
        renderBoard();

        let title;
        let text;
        let eyebrow = 'Round complete';
        let record = false;

        if (result === 'draw') {
            state.session.draws += 1;
            title = 'A draw.';
            text = 'Neither side found a line. The CPU is hard to beat — but not unbeatable.';
            setStatus('Draw. No line for either side.');
        } else if (result === 'X') {
            state.session.you += 1;
            eyebrow = 'Round won';
            title = state.mode === 'cpu' ? 'You win.' : 'Player 1 wins.';
            text = 'Three in a row. Take the round and go again.';
            setStatus(`${state.mode === 'cpu' ? 'You win' : 'Player 1 wins'} this round.`);
            A.vibrate([10, 30, 10, 30, 18]);
        } else {
            state.session.cpu += 1;
            eyebrow = 'Round lost';
            title = state.mode === 'cpu' ? 'CPU wins.' : 'Player 2 wins.';
            text = 'Three in a row for the other side. The next round is yours to take.';
            setStatus(`${state.mode === 'cpu' ? 'CPU wins' : 'Player 2 wins'} this round.`);
            if (state.mode === 'cpu') {
                const resultBest = A.writeBest(BEST_KEY, state.best + 1);
                state.best = resultBest.best || state.best;
                record = resultBest.isRecord;
                if (record) A.toast('New CPU win record');
            }
        }

        updateHud();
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

    const checkEnd = () => {
        const result = winner(state.board);
        if (result) {
            finishRound(result.mark);
            return true;
        }
        if (full(state.board)) {
            finishRound('draw');
            return true;
        }
        return false;
    };

    /* ---------------------------------------------------------------------
       Moves
       --------------------------------------------------------------------- */

    const place = (index, mark) => {
        state.board[index] = mark;
        state.winningLine = null;
        renderBoard();
    };

    const cpuMove = () => {
        if (!state.active || state.over || state.mode !== 'cpu') return;
        if (state.current !== 'O') return;
        const index = bestMove(state.board.slice());
        if (index === undefined) return;
        place(index, 'O');
        A.vibrate(4);
        if (checkEnd()) return;
        state.current = 'X';
        setStatus('Your move. The CPU is waiting.');
    };

    const playerMove = (index) => {
        if (!state.active || state.over || state.board[index]) return;
        if (state.mode === 'cpu' && state.current !== 'X') return;

        const mark = state.current;
        place(index, mark);
        A.vibrate(5);
        if (checkEnd()) return;

        if (state.mode === 'cpu') {
            state.current = 'O';
            setStatus('CPU is thinking…');
            window.clearTimeout(cpuTimer);
            cpuTimer = window.setTimeout(cpuMove, 320);
        } else {
            state.current = mark === 'X' ? 'O' : 'X';
            setStatus(`Player ${state.current === 'X' ? 1 : 2} to move. ${state.current} is up.`);
        }
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    boardEl.addEventListener('click', (event) => {
        const cell = event.target.closest('[data-index]');
        if (!cell) return;
        const index = Number(cell.getAttribute('data-index'));
        if (state.mode === 'cpu' && state.current !== 'X') return;
        playerMove(index);
    });

    els.modes.forEach((button) => {
        button.addEventListener('click', () => {
            const mode = button.getAttribute('data-mode');
            if (!mode || mode === state.mode) return;
            window.clearTimeout(cpuTimer);
            window.clearTimeout(resultTimer);
            state.mode = mode;
            state.session = { you: 0, cpu: 0, draws: 0 };
            state.board = Array(9).fill(null);
            state.winningLine = null;
            updateHud();
            showStart();
        });
    });

    els.newButton?.addEventListener('click', () => {
        startRound();
    });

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

    renderBoard();
    updateHud();
    showStart();
})();
