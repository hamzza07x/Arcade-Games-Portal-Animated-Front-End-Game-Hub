/* ==========================================================================
   Tetris
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-tetris';
    const COLS = 10;
    const ROWS = 20;
    const BLOCK = 30;

    const boardCanvas = document.getElementById('tetrisCanvas');
    const nextCanvas = document.getElementById('nextCanvas');
    const holdCanvas = document.getElementById('holdCanvas');
    const stage = document.querySelector('.g-stage');
    if (!boardCanvas || !nextCanvas || !holdCanvas) return;

    const ctx = boardCanvas.getContext('2d');
    const nextCtx = nextCanvas.getContext('2d');
    const holdCtx = holdCanvas.getContext('2d');

    const COLORS = {
        I: '#7fe3d2',
        J: '#8aa8ff',
        L: '#ffb072',
        O: '#ffe36e',
        S: '#8ce0a6',
        T: '#d5a6ff',
        Z: '#ff8a70'
    };

    const SHAPES = {
        I: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        J: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        L: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        O: [
            [1, 1],
            [1, 1]
        ],
        S: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        T: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        Z: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ]
    };

    const els = {
        score: document.querySelector('[data-score]'),
        lines: document.querySelector('[data-lines]'),
        level: document.querySelector('[data-level]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        pause: document.querySelector('[data-pause]'),
        pauseLabel: document.querySelector('[data-pause-label]'),
        restart: document.querySelector('[data-restart]'),
        overlay: document.getElementById('tetrisOverlay'),
        overlayEyebrow: document.getElementById('tetrisOverlayEyebrow'),
        overlayTitle: document.getElementById('tetrisOverlayTitle'),
        overlayText: document.getElementById('tetrisOverlayText'),
        overlayStats: document.getElementById('tetrisOverlayStats'),
        overlayScore: document.querySelector('[data-overlay-score]'),
        overlayLines: document.querySelector('[data-overlay-lines]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('tetrisOverlayHint')
    };

    let board = [];
    let active = null;
    let queue = [];
    let bag = [];
    let holdType = null;
    let canHold = true;
    let score = 0;
    let lines = 0;
    let level = 1;
    let best = A.readBest(BEST_KEY) || 0;
    let started = false;
    let paused = false;
    let over = false;
    let dropTimer = 0;
    let lastTime = 0;
    let overlayPrimaryAction = startGame;
    let pointerAction = null;

    const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));

    const shuffle = (items) => {
        const result = items.slice();
        for (let i = result.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    };

    const refillQueue = () => {
        while (queue.length < 3) {
            if (!bag.length) bag = shuffle(Object.keys(SHAPES));
            queue.push(bag.pop());
        }
    };

    const makePiece = (type) => {
        const matrix = SHAPES[type].map((row) => row.slice());
        return {
            type,
            matrix,
            x: Math.floor((COLS - matrix[0].length) / 2),
            y: 0
        };
    };

    const collides = (piece, offsetX = 0, offsetY = 0, matrix = piece.matrix) => {
        for (let row = 0; row < matrix.length; row += 1) {
            for (let col = 0; col < matrix[row].length; col += 1) {
                if (!matrix[row][col]) continue;
                const x = piece.x + col + offsetX;
                const y = piece.y + row + offsetY;
                if (x < 0 || x >= COLS || y >= ROWS) return true;
                if (y >= 0 && board[y][x]) return true;
            }
        }
        return false;
    };

    const rotateMatrix = (matrix, direction) => {
        const size = matrix.length;
        const result = Array.from({ length: size }, () => Array(size).fill(0));
        for (let row = 0; row < size; row += 1) {
            for (let col = 0; col < size; col += 1) {
                if (direction > 0) result[col][size - 1 - row] = matrix[row][col];
                else result[size - 1 - col][row] = matrix[row][col];
            }
        }
        return result;
    };

    const rotate = (direction) => {
        if (!active) return;
        const rotated = rotateMatrix(active.matrix, direction);
        for (const kick of [0, -1, 1, -2, 2]) {
            if (!collides(active, kick, 0, rotated)) {
                active.matrix = rotated;
                active.x += kick;
                draw();
                return;
            }
        }
    };

    const spawn = () => {
        refillQueue();
        const type = queue.shift();
        refillQueue();
        active = makePiece(type);
        canHold = true;
        if (collides(active)) {
            active = null;
            endGame();
            return;
        }
        drawNext();
        drawHold();
    };

    const merge = () => {
        if (!active) return;
        active.matrix.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                if (!cell) return;
                const x = active.x + colIndex;
                const y = active.y + rowIndex;
                if (y >= 0) board[y][x] = active.type;
            });
        });
    };

    const clearLines = () => {
        const remaining = board.filter((row) => !row.every(Boolean));
        const cleared = ROWS - remaining.length;
        if (!cleared) return 0;
        board = [
            ...Array.from({ length: cleared }, () => Array(COLS).fill(null)),
            ...remaining
        ];
        const table = [0, 100, 300, 500, 800];
        score += table[cleared] * level;
        lines += cleared;
        const newLevel = Math.min(20, Math.floor(lines / 10) + 1);
        if (newLevel !== level) {
            level = newLevel;
            A.toast(`Level ${level} — speed up`);
        }
        return cleared;
    };

    const lockPiece = () => {
        if (!active) return;
        merge();
        active = null;
        clearLines();
        updateHud();
        spawn();
    };

    const move = (dx, dy, countScore = false) => {
        if (!active || paused || over) return false;
        if (!collides(active, dx, dy)) {
            active.x += dx;
            active.y += dy;
            if (countScore && dy > 0) {
                score += 1;
                updateHud();
            }
            return true;
        }
        if (dy > 0) lockPiece();
        return false;
    };

    const softDrop = () => {
        if (!active || paused || over) return;
        if (!collides(active, 0, 1)) {
            active.y += 1;
            score += 1;
            updateHud();
        } else {
            lockPiece();
        }
        dropTimer = 0;
    };

    const hardDrop = () => {
        if (!active || paused || over) return;
        let distance = 0;
        while (!collides(active, 0, 1)) {
            active.y += 1;
            distance += 1;
        }
        score += distance * 2;
        updateHud();
        lockPiece();
        dropTimer = 0;
    };

    const holdPiece = () => {
        if (!active || !canHold || paused || over) return;
        const current = active.type;
        if (holdType === null) {
            holdType = current;
            spawn();
        } else {
            const swapped = holdType;
            holdType = current;
            active = makePiece(swapped);
            if (collides(active)) {
                active = null;
                endGame();
                return;
            }
        }
        canHold = false;
        drawHold();
        drawNext();
        draw();
    };

    /* ---------------------------------------------------------------------
       Drawing
       --------------------------------------------------------------------- */

    const rounded = (context, x, y, width, height, radius) => {
        const r = Math.min(radius, width / 2, height / 2);
        context.beginPath();
        context.moveTo(x + r, y);
        context.arcTo(x + width, y, x + width, y + height, r);
        context.arcTo(x + width, y + height, x, y + height, r);
        context.arcTo(x, y + height, x, y, r);
        context.arcTo(x, y, x + width, y, r);
        context.closePath();
    };

    const drawBlock = (context, px, py, size, color, alpha = 1) => {
        context.globalAlpha = alpha;
        rounded(context, px + 1.5, py + 1.5, size - 3, size - 3, Math.max(3, size * .16));
        context.fillStyle = color;
        context.fill();
        context.fillStyle = 'rgba(255, 255, 255, .2)';
        rounded(context, px + 4, py + 4, size - 8, Math.max(2, size * .15), 2);
        context.fill();
        context.strokeStyle = 'rgba(0, 0, 0, .22)';
        context.lineWidth = 1;
        rounded(context, px + 1.5, py + 1.5, size - 3, size - 3, Math.max(3, size * .16));
        context.stroke();
        context.globalAlpha = 1;
    };

    const drawMatrix = (context, matrix, type, originX, originY, size, alpha = 1) => {
        matrix.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                if (!cell) return;
                drawBlock(context, originX + colIndex * size, originY + rowIndex * size, size, COLORS[type], alpha);
            });
        });
    };

    const drawGrid = () => {
        ctx.clearRect(0, 0, boardCanvas.width, boardCanvas.height);
        const gradient = ctx.createLinearGradient(0, 0, 0, boardCanvas.height);
        gradient.addColorStop(0, '#08130d');
        gradient.addColorStop(1, '#040a07');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);

        ctx.strokeStyle = 'rgba(197, 235, 209, .055)';
        ctx.lineWidth = 1;
        for (let col = 1; col < COLS; col += 1) {
            ctx.beginPath();
            ctx.moveTo(col * BLOCK + .5, 0);
            ctx.lineTo(col * BLOCK + .5, boardCanvas.height);
            ctx.stroke();
        }
        for (let row = 1; row < ROWS; row += 1) {
            ctx.beginPath();
            ctx.moveTo(0, row * BLOCK + .5);
            ctx.lineTo(boardCanvas.width, row * BLOCK + .5);
            ctx.stroke();
        }
    };

    const draw = () => {
        drawGrid();

        board.forEach((row, rowIndex) => {
            row.forEach((type, colIndex) => {
                if (type) drawBlock(ctx, colIndex * BLOCK, rowIndex * BLOCK, BLOCK, COLORS[type]);
            });
        });

        if (active) {
            let ghostY = active.y;
            while (!collides(active, 0, ghostY - active.y + 1)) ghostY += 1;
            active.matrix.forEach((row, rowIndex) => {
                row.forEach((cell, colIndex) => {
                    if (!cell || ghostY + rowIndex < 0) return;
                    const px = (active.x + colIndex) * BLOCK;
                    const py = (ghostY + rowIndex) * BLOCK;
                    rounded(ctx, px + 3, py + 3, BLOCK - 6, BLOCK - 6, 4);
                    ctx.strokeStyle = COLORS[active.type];
                    ctx.globalAlpha = .28;
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                });
            });

            active.matrix.forEach((row, rowIndex) => {
                row.forEach((cell, colIndex) => {
                    if (!cell || active.y + rowIndex < 0) return;
                    drawBlock(ctx, (active.x + colIndex) * BLOCK, (active.y + rowIndex) * BLOCK, BLOCK, COLORS[active.type]);
                });
            });
        }

        const flare = ctx.createLinearGradient(0, 0, 0, 90);
        flare.addColorStop(0, 'rgba(255, 255, 255, .03)');
        flare.addColorStop(1, 'transparent');
        ctx.fillStyle = flare;
        ctx.fillRect(0, 0, boardCanvas.width, 90);
    };

    const drawNext = () => {
        nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
        const slotHeight = nextCanvas.height / 3;
        queue.slice(0, 3).forEach((type, index) => {
            const matrix = SHAPES[type];
            const cell = 13;
            const filledCols = [];
            const filledRows = [];
            matrix.forEach((row, rowIndex) => row.forEach((value, colIndex) => {
                if (value) {
                    filledCols.push(colIndex);
                    filledRows.push(rowIndex);
                }
            }));
            const width = (Math.max(...filledCols) - Math.min(...filledCols) + 1) * cell;
            const height = (Math.max(...filledRows) - Math.min(...filledRows) + 1) * cell;
            const offsetX = (nextCanvas.width - width) / 2 - Math.min(...filledCols) * cell;
            const offsetY = index * slotHeight + (slotHeight - height) / 2 - Math.min(...filledRows) * cell;
            drawMatrix(nextCtx, matrix, type, offsetX, offsetY, cell, .96);
        });
    };

    const drawHold = () => {
        holdCtx.clearRect(0, 0, holdCanvas.width, holdCanvas.height);
        if (!holdType) return;
        const matrix = SHAPES[holdType];
        const cell = 14;
        const filledCols = [];
        const filledRows = [];
        matrix.forEach((row, rowIndex) => row.forEach((value, colIndex) => {
            if (value) {
                filledCols.push(colIndex);
                filledRows.push(rowIndex);
            }
        }));
        const width = (Math.max(...filledCols) - Math.min(...filledCols) + 1) * cell;
        const height = (Math.max(...filledRows) - Math.min(...filledRows) + 1) * cell;
        const offsetX = (holdCanvas.width - width) / 2 - Math.min(...filledCols) * cell;
        const offsetY = (holdCanvas.height - height) / 2 - Math.min(...filledRows) * cell;
        drawMatrix(holdCtx, matrix, holdType, offsetX, offsetY, cell, canHold ? .96 : .38);
    };

    /* ---------------------------------------------------------------------
       HUD and overlay
       --------------------------------------------------------------------- */

    const updateHud = () => {
        if (els.score) els.score.textContent = String(score);
        if (els.lines) els.lines.textContent = String(lines);
        if (els.level) els.level.textContent = String(level);
        const displayBest = Math.max(best, score);
        const bestLabel = displayBest > 0 ? displayBest.toLocaleString('en-US') : '—';
        if (els.best) els.best.textContent = bestLabel;
        if (els.bestSide) els.bestSide.textContent = best > 0 ? best.toLocaleString('en-US') : '—';
        const isRecord = score > best && score > 0;
        els.best?.classList.toggle('is-record', isRecord);
        els.bestSide?.classList.toggle('is-record', isRecord);
    };

    const showOverlay = ({ eyebrow, title, text, primary, secondary, hint, stats }) => {
        if (!els.overlay) return;
        if (els.overlayEyebrow) els.overlayEyebrow.textContent = eyebrow;
        if (els.overlayTitle) els.overlayTitle.textContent = title;
        if (els.overlayText) els.overlayText.textContent = text;
        if (els.overlayPrimary) els.overlayPrimary.textContent = primary;
        if (els.overlaySecondary) {
            els.overlaySecondary.hidden = !secondary;
            if (secondary) els.overlaySecondary.textContent = secondary;
        }
        if (els.overlayHint) els.overlayHint.textContent = hint;
        if (els.overlayStats) {
            els.overlayStats.hidden = !stats;
            if (stats) {
                if (els.overlayScore) els.overlayScore.textContent = String(score);
                if (els.overlayLines) els.overlayLines.textContent = String(lines);
            }
        }
        els.overlayPrimary?.focus({ preventScroll: true });
        els.overlay.classList.add('is-visible');
    };

    const hideOverlay = () => {
        els.overlay?.classList.remove('is-visible');
    };

    const showStart = () => {
        overlayPrimaryAction = startGame;
        showOverlay({
            eyebrow: 'Classic Arcade',
            title: 'Ready to stack?',
            text: 'Clear lines to score. Every ten lines the pieces fall a little faster.',
            primary: 'Start game',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    };

    const showPause = () => {
        overlayPrimaryAction = togglePause;
        showOverlay({
            eyebrow: 'Paused',
            title: 'Take a breath.',
            text: 'The stack will wait. Resume when you are ready.',
            primary: 'Resume',
            secondary: 'Restart run',
            hint: 'Press P or Escape to resume',
            stats: true
        });
        els.overlaySecondary.onclick = () => startGame();
    };

    const endGame = () => {
        over = true;
        started = false;
        paused = false;
        if (els.pause) els.pause.disabled = true;
        const result = A.writeBest(BEST_KEY, score);
        best = result.best || best;
        if (result.isRecord) A.toast('New personal best');
        updateHud();
        overlayPrimaryAction = startGame;
        showOverlay({
            eyebrow: result.isRecord ? 'New personal best' : 'Run over',
            title: 'The stack reached the top.',
            text: result.isRecord
                ? 'A new high score is saved to this browser. One more run?'
                : `You cleared ${lines} ${lines === 1 ? 'line' : 'lines'} and reached level ${level}.`,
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
        draw();
    };

    /* ---------------------------------------------------------------------
       Game state
       --------------------------------------------------------------------- */

    function startGame() {
        board = emptyBoard();
        queue = [];
        bag = shuffle(Object.keys(SHAPES));
        holdType = null;
        canHold = true;
        score = 0;
        lines = 0;
        level = 1;
        dropTimer = 0;
        started = true;
        paused = false;
        over = false;
        if (els.pause) {
            els.pause.disabled = false;
            if (els.pauseLabel) els.pauseLabel.textContent = 'Pause';
        }
        hideOverlay();
        refillQueue();
        spawn();
        updateHud();
        draw();
        stage?.focus?.({ preventScroll: true });
    }

    function togglePause() {
        if (!started || over) return;
        paused = !paused;
        if (els.pauseLabel) els.pauseLabel.textContent = paused ? 'Resume' : 'Pause';
        if (paused) showPause();
        else hideOverlay();
    }

    /* ---------------------------------------------------------------------
       Loop
       --------------------------------------------------------------------- */

    const dropInterval = () => Math.max(105, 900 - (level - 1) * 72);

    const loop = (time) => {
        if (!lastTime) lastTime = time;
        const delta = Math.min(60, time - lastTime);
        lastTime = time;

        if (started && !paused && !over && active) {
            dropTimer += delta;
            if (dropTimer >= dropInterval()) {
                dropTimer = 0;
                if (!collides(active, 0, 1)) {
                    active.y += 1;
                } else {
                    lockPiece();
                }
            }
        }

        draw();
        window.requestAnimationFrame(loop);
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    const handleAction = (action) => {
        if (!started || paused || over) return;
        switch (action) {
            case 'left': move(-1, 0); break;
            case 'right': move(1, 0); break;
            case 'down': softDrop(); break;
            case 'drop': hardDrop(); break;
            case 'rotate': rotate(1); break;
            case 'hold': holdPiece(); break;
            default: break;
        }
        draw();
    };

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            overlayPrimaryAction();
            return;
        }

        if (event.key.toLowerCase() === 'p' || event.key === 'Escape') {
            if (started && !over) {
                event.preventDefault();
                togglePause();
            }
            return;
        }

        if (!started || paused || over) return;

        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                handleAction('left');
                break;
            case 'ArrowRight':
                event.preventDefault();
                handleAction('right');
                break;
            case 'ArrowDown':
                event.preventDefault();
                handleAction('down');
                break;
            case 'ArrowUp':
            case 'x':
            case 'X':
                event.preventDefault();
                handleAction('rotate');
                break;
            case 'z':
            case 'Z':
                event.preventDefault();
                if (active) {
                    const rotated = rotateMatrix(active.matrix, -1);
                    for (const kick of [0, -1, 1, -2, 2]) {
                        if (!collides(active, kick, 0, rotated)) {
                            active.matrix = rotated;
                            active.x += kick;
                            break;
                        }
                    }
                }
                draw();
                break;
            case ' ':
                event.preventDefault();
                handleAction('drop');
                break;
            case 'c':
            case 'C':
            case 'Shift':
                event.preventDefault();
                handleAction('hold');
                break;
            default:
                break;
        }
    });

    els.overlayPrimary?.addEventListener('click', () => overlayPrimaryAction());
    els.pause?.addEventListener('click', togglePause);
    els.restart?.addEventListener('click', startGame);

    document.querySelectorAll('[data-action]').forEach((button) => {
        const action = button.getAttribute('data-action');
        button.addEventListener('pointerdown', (event) => {
            event.preventDefault();
            handleAction(action);
            pointerAction = action;
        });
        button.addEventListener('click', (event) => {
            event.preventDefault();
            if (pointerAction === action) {
                pointerAction = null;
                return;
            }
            handleAction(action);
        });
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && started && !paused && !over) togglePause();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    board = emptyBoard();
    refillQueue();
    updateHud();
    drawNext();
    drawHold();
    draw();
    showStart();
    window.requestAnimationFrame(loop);
})();
