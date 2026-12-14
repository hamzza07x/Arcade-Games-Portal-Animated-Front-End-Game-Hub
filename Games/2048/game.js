/* ==========================================================================
   2048
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-2048';
    const SIZE = 4;
    const COUNT = SIZE * SIZE;

    const boardEl = document.getElementById('board2048');
    if (!boardEl) return;

    const els = {
        score: document.querySelector('[data-score]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        moves: document.querySelector('[data-moves]'),
        top: document.querySelector('[data-top]'),
        newButton: document.querySelector('[data-new]'),
        undo: document.querySelector('[data-undo]'),
        overlay: document.getElementById('overlay2048'),
        overlayEyebrow: document.getElementById('overlayEyebrow2048'),
        overlayTitle: document.getElementById('overlayTitle2048'),
        overlayText: document.getElementById('overlayText2048'),
        overlayStats: document.getElementById('overlayStats2048'),
        overlayScore: document.querySelector('[data-overlay-score]'),
        overlayMoves: document.querySelector('[data-overlay-moves]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('overlayHint2048')
    };

    let grid = Array(COUNT).fill(0);
    let score = 0;
    let moves = 0;
    let best = A.readBest(BEST_KEY) || 0;
    let running = false;
    let over = false;
    let won = false;
    let history = [];
    let spawnedIndex = -1;
    let mergedIndices = new Set();
    let overlayAction = startNewGame;
    let announcedRecord = false;
    let winShown = false;

    const valueAt = (row, col) => grid[row * SIZE + col];
    const setValue = (row, col, value) => {
        grid[row * SIZE + col] = value;
    };

    const emptyIndices = () => grid
        .map((value, index) => (value === 0 ? index : -1))
        .filter((index) => index >= 0);

    const addRandomTile = () => {
        const open = emptyIndices();
        if (!open.length) return -1;
        const index = open[Math.floor(Math.random() * open.length)];
        grid[index] = Math.random() < .9 ? 2 : 4;
        return index;
    };

    const highestTile = () => grid.reduce((max, value) => Math.max(max, value), 0);

    const hasMoves = () => {
        if (emptyIndices().length) return true;
        for (let row = 0; row < SIZE; row += 1) {
            for (let col = 0; col < SIZE; col += 1) {
                const value = valueAt(row, col);
                if (col + 1 < SIZE && valueAt(row, col + 1) === value) return true;
                if (row + 1 < SIZE && valueAt(row + 1, col) === value) return true;
            }
        }
        return false;
    };

    /* ---------------------------------------------------------------------
       Rendering
       --------------------------------------------------------------------- */

    const render = () => {
        boardEl.innerHTML = grid.map((value, index) => {
            if (!value) {
                return '<div class="cell-2048" role="gridcell" aria-label="Empty cell"></div>';
            }
            const sizeClass = value >= 1000 ? ' is-tiny' : value >= 100 ? ' is-small' : '';
            const fresh = index === spawnedIndex ? ' is-new' : '';
            const merged = mergedIndices.has(index) ? ' is-merged' : '';
            return `<div class="cell-2048" role="gridcell" aria-label="${value}">
                <div class="tile-2048${sizeClass}${fresh}${merged}" data-value="${value}">${value}</div>
            </div>`;
        }).join('');
    };

    const updateHud = () => {
        if (els.score) els.score.textContent = score.toLocaleString('en-US');
        if (els.moves) els.moves.textContent = String(moves);
        if (els.top) els.top.textContent = String(highestTile());
        const displayBest = Math.max(best, score);
        const bestLabel = displayBest > 0 ? displayBest.toLocaleString('en-US') : '—';
        if (els.best) els.best.textContent = bestLabel;
        if (els.bestSide) els.bestSide.textContent = best > 0 ? best.toLocaleString('en-US') : '—';
        if (els.undo) els.undo.disabled = history.length === 0 || !running;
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
        if (els.overlayScore) els.overlayScore.textContent = score.toLocaleString('en-US');
        if (els.overlayMoves) els.overlayMoves.textContent = String(moves);
        els.overlay?.classList.add('is-visible');
        els.overlayPrimary?.focus({ preventScroll: true });
    };

    const hideOverlay = () => els.overlay?.classList.remove('is-visible');

    const overlayVisible = () => els.overlay?.classList.contains('is-visible');

    const preparePreview = () => {
        grid = Array(COUNT).fill(0);
        score = 0;
        moves = 0;
        won = false;
        over = false;
        running = false;
        winShown = false;
        history = [];
        spawnedIndex = addRandomTile();
        addRandomTile();
        mergedIndices = new Set();
        render();
        updateHud();
    };

    function startNewGame() {
        grid = Array(COUNT).fill(0);
        score = 0;
        moves = 0;
        won = false;
        over = false;
        running = true;
        history = [];
        announcedRecord = false;
        winShown = false;
        spawnedIndex = addRandomTile();
        addRandomTile();
        mergedIndices = new Set();
        hideOverlay();
        render();
        updateHud();
        boardEl.focus({ preventScroll: true });
    }

    const showStart = () => {
        overlayAction = startNewGame;
        running = false;
        showOverlay({
            eyebrow: 'Puzzle',
            title: 'Double up.',
            text: 'Slide every tile in one direction. Equal neighbours merge into their sum. Reach 2048 without filling the board.',
            primary: 'Start game',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const saveRecord = () => {
        if (score <= 0 || score < best) return;
        const previousBest = best;
        best = Math.max(best, score);
        const result = A.writeBest(BEST_KEY, best);
        if (result.best) best = result.best;
        if ((result.isRecord || score > previousBest) && !announcedRecord) {
            announcedRecord = true;
            A.toast('New personal best');
        }
    };

    const gameOver = () => {
        running = false;
        over = true;
        saveRecord();
        updateHud();
        overlayAction = startNewGame;
        showOverlay({
            eyebrow: announcedRecord ? 'New personal best' : 'No moves left',
            title: 'The board is full.',
            text: `You finished with ${score.toLocaleString('en-US')} points and a top tile of ${highestTile()}.`,
            primary: 'New game',
            secondary: 'Game overview',
            hint: 'Press Enter for a fresh board',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('index.html');
            };
        }
    };

    const showWin = () => {
        saveRecord();
        updateHud();
        winShown = true;
        overlayAction = keepPlaying;
        showOverlay({
            eyebrow: '2048 reached',
            title: 'You made the tile.',
            text: 'The board is yours. Keep merging for a higher number, or start over.',
            primary: 'Keep playing',
            secondary: 'Game overview',
            hint: 'Press Enter to keep playing',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('index.html');
            };
        }
    };

    const keepPlaying = () => {
        hideOverlay();
        boardEl.focus({ preventScroll: true });
        if (!hasMoves()) window.setTimeout(gameOver, 180);
    };

    /* ---------------------------------------------------------------------
       Moves
       --------------------------------------------------------------------- */

    const lineCoords = (direction) => {
        const lines = [];
        if (direction === 'left' || direction === 'right') {
            for (let row = 0; row < SIZE; row += 1) {
                const coords = [];
                for (let step = 0; step < SIZE; step += 1) {
                    const col = direction === 'left' ? step : SIZE - 1 - step;
                    coords.push([row, col]);
                }
                lines.push(coords);
            }
        } else {
            for (let col = 0; col < SIZE; col += 1) {
                const coords = [];
                for (let step = 0; step < SIZE; step += 1) {
                    const row = direction === 'up' ? step : SIZE - 1 - step;
                    coords.push([row, col]);
                }
                lines.push(coords);
            }
        }
        return lines;
    };

    const bump = () => {
        boardEl.classList.remove('is-bumping');
        void boardEl.offsetWidth;
        boardEl.classList.add('is-bumping');
        window.setTimeout(() => boardEl.classList.remove('is-bumping'), 200);
    };

    const move = (direction) => {
        if (!running || over || overlayVisible()) return;
        const beforeGrid = grid.slice();
        const beforeScore = score;
        const beforeMoves = moves;
        const beforeWon = won;
        const next = Array(COUNT).fill(0);
        const gainedPositions = new Set();
        let gained = 0;

        lineCoords(direction).forEach((coords) => {
            const values = coords
                .map(([row, col]) => valueAt(row, col))
                .filter((value) => value !== 0);
            const output = [];
            const mergedAt = [];

            for (let index = 0; index < values.length; index += 1) {
                if (index + 1 < values.length && values[index] === values[index + 1]) {
                    const mergedValue = values[index] * 2;
                    output.push(mergedValue);
                    mergedAt.push(output.length - 1);
                    gained += mergedValue;
                    index += 1;
                } else {
                    output.push(values[index]);
                }
            }

            while (output.length < SIZE) output.push(0);

            coords.forEach(([row, col], index) => {
                next[row * SIZE + col] = output[index];
                if (mergedAt.includes(index)) gainedPositions.add(row * SIZE + col);
            });
        });

        if (next.join(',') === beforeGrid.join(',')) {
            bump();
            return;
        }

        history.push({
            grid: beforeGrid,
            score: beforeScore,
            moves: beforeMoves,
            won: beforeWon
        });
        if (history.length > 12) history.shift();

        grid = next;
        score += gained;
        moves += 1;
        spawnedIndex = addRandomTile();
        mergedIndices = gainedPositions;

        const justWon = !won && grid.includes(2048);
        if (justWon) won = true;
        if (score > 0) saveRecord();
        updateHud();
        render();

        if (justWon) {
            window.setTimeout(() => {
                if (running && !over && !winShown) showWin();
            }, 220);
            return;
        }

        if (!hasMoves()) {
            window.setTimeout(gameOver, 230);
        }
    };

    const undo = () => {
        if (!history.length || !running || overlayVisible()) return;
        const snapshot = history.pop();
        grid = snapshot.grid;
        score = snapshot.score;
        moves = snapshot.moves;
        won = snapshot.won;
        over = false;
        spawnedIndex = -1;
        mergedIndices = new Set();
        updateHud();
        render();
        boardEl.focus({ preventScroll: true });
        A.toast('Move undone');
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    const directions = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
        a: 'left',
        d: 'right',
        w: 'up',
        s: 'down'
    };

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && overlayVisible()) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            overlayAction();
            return;
        }

        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
            if (!overlayVisible()) {
                event.preventDefault();
                undo();
            }
            return;
        }

        if (overlayVisible()) return;
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        const direction = directions[key];
        if (!direction) return;
        event.preventDefault();
        move(direction);
    });

    document.querySelectorAll('[data-dir]').forEach((button) => {
        button.addEventListener('click', () => move(button.getAttribute('data-dir')));
    });

    let touchStart = null;

    boardEl.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        touchStart = { x: event.clientX, y: event.clientY };
    });

    const endSwipe = (event) => {
        if (!touchStart) return;
        const dx = event.clientX - touchStart.x;
        const dy = event.clientY - touchStart.y;
        touchStart = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
    };

    boardEl.addEventListener('pointerup', endSwipe);
    boardEl.addEventListener('pointercancel', () => { touchStart = null; });

    els.overlayPrimary?.addEventListener('click', () => overlayAction());
    els.newButton?.addEventListener('click', startNewGame);
    els.undo?.addEventListener('click', undo);

    window.addEventListener('pageshow', () => {
        best = A.readBest(BEST_KEY) || best;
        updateHud();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    preparePreview();
    showStart();
})();
