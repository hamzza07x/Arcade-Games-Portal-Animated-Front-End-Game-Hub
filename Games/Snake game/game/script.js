(() => {
    'use strict';

    const GRID_SIZE = 30;
    const CELL_SIZE = 20;
    const BOARD_SIZE = GRID_SIZE * CELL_SIZE;
    const SPEEDS = { easy: 200, medium: 130, hard: 80 };
    const LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
    const SCORE_KEYS = {
        easy: 'snakeHighScoreEasy',
        medium: 'snakeHighScoreMedium',
        hard: 'snakeHighScoreHard'
    };
    const LEVEL_KEY = 'snakeDifficulty';
    const BOARD_KEY = 'snakeBoardTheme';
    const BOARD_THEMES = ['classic', 'forest', 'ocean', 'sunset', 'galaxy'];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const body = document.body;
    const menuScreen = document.getElementById('menuScreen');
    const gameScreen = document.getElementById('gameScreen');
    const menuViews = {
        main: document.getElementById('mainMenu'),
        levels: document.getElementById('levelsMenu'),
        about: document.getElementById('aboutMenu'),
        settings: document.getElementById('settingsMenu')
    };
    const viewTitles = {
        levels: document.getElementById('levelsTitle'),
        about: document.getElementById('aboutTitle'),
        settings: document.getElementById('settingsTitle')
    };
    const startBtn = document.getElementById('startBtn');
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BOARD_SIZE * pixelRatio;
    canvas.height = BOARD_SIZE * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const scoreEl = document.getElementById('score');
    const currentLevelEl = document.getElementById('currentLevel');
    const highScoreEl = document.getElementById('highScore');
    const selectedLevelEl = document.getElementById('selectedLevel');
    const pauseBtn = document.getElementById('pauseBtn');
    const pauseLabel = document.getElementById('pauseLabel');
    const pauseBadge = document.getElementById('pauseBadge');
    const boardStatus = document.getElementById('boardStatus');
    const menuBtn = document.getElementById('menuBtn');
    const levelButtons = Array.from(document.querySelectorAll('[data-level]'));
    const themeButtons = Array.from(document.querySelectorAll('[data-board-theme]'));
    const openButtons = Array.from(document.querySelectorAll('[data-open]'));
    const backButtons = Array.from(document.querySelectorAll('[data-back]'));
    const dpadButtons = Array.from(document.querySelectorAll('[data-dir]'));
    const gameOverDialog = document.getElementById('gameOverDialog');
    const finalScoreEl = document.getElementById('finalScore');
    const newHighScoreEl = document.getElementById('newHighScore');
    const restartBtn = document.getElementById('restartBtn');
    const menuFromDialog = document.getElementById('menuFromDialog');

    const readStoredValue = (key, allowed, fallback) => {
        try {
            const value = localStorage.getItem(key);
            return allowed.includes(value) ? value : fallback;
        } catch (error) {
            return fallback;
        }
    };

    const readStoredScore = (key) => {
        try {
            const value = parseInt(localStorage.getItem(key), 10);
            return Number.isFinite(value) && value > 0 ? value : 0;
        } catch (error) {
            return 0;
        }
    };

    const highScores = {
        easy: readStoredScore(SCORE_KEYS.easy),
        medium: readStoredScore(SCORE_KEYS.medium),
        hard: readStoredScore(SCORE_KEYS.hard)
    };

    let currentDifficulty = readStoredValue(LEVEL_KEY, Object.keys(SPEEDS), 'easy');
    let currentView = 'main';
    let boardTheme = readStoredValue(BOARD_KEY, BOARD_THEMES, 'classic');
    let snake = [];
    let food = { x: 0, y: 0 };
    let direction = { x: 1, y: 0 };
    let directionQueue = [];
    let score = 0;
    let gameRunning = false;
    let gamePaused = false;
    let timer = 0;
    let palette = {};
    let touchStartX = 0;
    let touchStartY = 0;

    const refreshPalette = () => {
        const styles = getComputedStyle(body);
        const read = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
        palette = {
            bg: read('--board-bg', '#0d2117'),
            grid: read('--board-grid', 'rgba(167, 234, 185, .075)'),
            snake: read('--board-snake', '#5fce8a'),
            snakeDeep: read('--board-snake-deep', '#3a9d63'),
            head: read('--board-head', '#c4f6d1'),
            food: read('--board-food', '#ff8a4c'),
            leaf: read('--board-leaf', '#8fdd9f'),
            eye: read('--board-eye', '#143522')
        };
    };

    const renderScoreLabels = () => {
        const best = highScores[currentDifficulty] || 0;
        highScoreEl.textContent = String(best);
        document.querySelectorAll('[data-score]').forEach((element) => {
            const level = element.dataset.score;
            if (level in highScores) element.textContent = String(highScores[level]);
        });
    };

    const renderLevelState = () => {
        selectedLevelEl.textContent = LABELS[currentDifficulty];
        currentLevelEl.textContent = LABELS[currentDifficulty];
        levelButtons.forEach((button) => {
            const isActive = button.dataset.level === currentDifficulty;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        });
        renderScoreLabels();
    };

    const showView = (name) => {
        if (!(name in menuViews)) return;
        currentView = name;
        Object.entries(menuViews).forEach(([key, view]) => {
            view.hidden = key !== name;
        });
        const title = viewTitles[name];
        if (title) title.focus({ preventScroll: true });
    };

    const showMainMenu = () => {
        showView('main');
        startBtn.focus({ preventScroll: true });
    };

    const setDifficulty = (level) => {
        if (!(level in SPEEDS)) return;
        currentDifficulty = level;
        try {
            localStorage.setItem(LEVEL_KEY, level);
        } catch (error) {
            /* Ignore blocked storage. */
        }
        renderLevelState();
        showMainMenu();
    };

    const applyBoardTheme = (theme, persist = false) => {
        boardTheme = BOARD_THEMES.includes(theme) ? theme : 'classic';
        body.dataset.board = boardTheme;
        themeButtons.forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.boardTheme === boardTheme));
        });
        if (persist) {
            try {
                localStorage.setItem(BOARD_KEY, boardTheme);
            } catch (error) {
                /* Ignore blocked storage. */
            }
        }
        refreshPalette();
        if (snake.length) draw();
    };

    const updateScore = () => {
        scoreEl.textContent = String(score);
    };

    const roundedRect = (x, y, width, height, radius) => {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + width, y, x + width, y + height, radius);
        ctx.arcTo(x + width, y + height, x, y + height, radius);
        ctx.arcTo(x, y + height, x, y, radius);
        ctx.arcTo(x, y, x + width, y, radius);
        ctx.closePath();
    };

    const generateFood = () => {
        const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
        const freeCells = [];
        for (let y = 0; y < GRID_SIZE; y += 1) {
            for (let x = 0; x < GRID_SIZE; x += 1) {
                if (!occupied.has(`${x},${y}`)) freeCells.push({ x, y });
            }
        }
        if (!freeCells.length) return false;
        food = freeCells[Math.floor(Math.random() * freeCells.length)];
        return true;
    };

    const draw = () => {
        if (!palette.bg) refreshPalette();

        const size = BOARD_SIZE;
        ctx.fillStyle = palette.bg;
        ctx.fillRect(0, 0, size, size);

        ctx.strokeStyle = palette.grid;
        ctx.lineWidth = 1;
        for (let i = 1; i < GRID_SIZE; i += 1) {
            const offset = i * CELL_SIZE + 0.5;
            ctx.beginPath();
            ctx.moveTo(offset, 0);
            ctx.lineTo(offset, size);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, offset);
            ctx.lineTo(size, offset);
            ctx.stroke();
        }

        if (food) {
            const fx = food.x * CELL_SIZE + CELL_SIZE / 2;
            const fy = food.y * CELL_SIZE + CELL_SIZE / 2;

            ctx.fillStyle = palette.food;
            ctx.beginPath();
            ctx.arc(fx, fy, 7.4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(255, 255, 255, .45)';
            ctx.beginPath();
            ctx.arc(fx - 2.4, fy - 2.6, 1.9, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = palette.leaf;
            ctx.beginPath();
            ctx.ellipse(fx + 4.5, fy - 9, 4.4, 2.6, -0.65, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let index = snake.length - 1; index >= 0; index -= 1) {
            const segment = snake[index];
            const isHead = index === 0;
            const x = segment.x * CELL_SIZE + 1.5;
            const y = segment.y * CELL_SIZE + 1.5;
            const segmentSize = CELL_SIZE - 3;

            if (isHead) {
                ctx.fillStyle = palette.head;
                roundedRect(x - 0.5, y - 0.5, segmentSize + 1, segmentSize + 1, 6);
            } else {
                const tint = index % 2 === 0 ? palette.snake : palette.snakeDeep;
                ctx.fillStyle = tint;
                roundedRect(x, y, segmentSize, segmentSize, 5);
            }
            ctx.fill();

            if (isHead) {
                const cx = segment.x * CELL_SIZE + CELL_SIZE / 2;
                const cy = segment.y * CELL_SIZE + CELL_SIZE / 2;
                const perpX = -direction.y;
                const perpY = direction.x;
                ctx.fillStyle = palette.eye;

                [-1, 1].forEach((side) => {
                    const ex = cx + direction.x * 3.4 + perpX * side * 3.6;
                    const ey = cy + direction.y * 3.4 + perpY * side * 3.6;
                    ctx.beginPath();
                    ctx.arc(ex, ey, 1.7, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
        }
    };

    const resetGame = () => {
        window.clearTimeout(timer);
        snake = [
            { x: 12, y: 15 },
            { x: 11, y: 15 },
            { x: 10, y: 15 }
        ];
        direction = { x: 1, y: 0 };
        directionQueue = [];
        score = 0;
        gamePaused = false;
        pauseBtn.disabled = false;
        pauseBtn.setAttribute('aria-pressed', 'false');
        pauseLabel.textContent = 'Pause';
        pauseBadge.hidden = true;
        boardStatus.textContent = 'Live';
        generateFood();
        updateScore();
        renderScoreLabels();
        draw();
    };

    const stopLoop = () => {
        window.clearTimeout(timer);
        timer = 0;
    };

    const scheduleLoop = () => {
        stopLoop();
        if (!gameRunning || gamePaused) return;
        timer = window.setTimeout(tick, SPEEDS[currentDifficulty]);
    };

    const gameOver = () => {
        gameRunning = false;
        gamePaused = false;
        stopLoop();
        boardStatus.textContent = 'Over';
        pauseBtn.disabled = true;

        const previousBest = highScores[currentDifficulty];
        const isNewBest = score > previousBest;
        if (isNewBest) {
            highScores[currentDifficulty] = score;
            try {
                localStorage.setItem(SCORE_KEYS[currentDifficulty], String(score));
            } catch (error) {
                /* Ignore blocked storage. */
            }
        }

        renderScoreLabels();
        finalScoreEl.textContent = String(score);
        newHighScoreEl.hidden = !isNewBest;

        if (typeof gameOverDialog.showModal === 'function') {
            gameOverDialog.showModal();
        } else {
            gameOverDialog.setAttribute('open', '');
        }
        restartBtn.focus({ preventScroll: true });
    };

    function tick() {
        if (!gameRunning || gamePaused) return;

        if (directionQueue.length) {
            const next = directionQueue.shift();
            if (!(next.x === -direction.x && next.y === -direction.y)) {
                direction = next;
            }
        }

        const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
            gameOver();
            return;
        }

        const willEat = head.x === food.x && head.y === food.y;
        const bodyToCheck = willEat ? snake : snake.slice(0, -1);
        if (bodyToCheck.some((segment) => segment.x === head.x && segment.y === head.y)) {
            gameOver();
            return;
        }

        snake.unshift(head);

        if (willEat) {
            score += 10;
            updateScore();
            generateFood();
        } else {
            snake.pop();
        }

        draw();
        scheduleLoop();
    }

    const startGame = () => {
        if (!gameScreen.hidden && gameRunning) return;
        if (gameOverDialog.open) gameOverDialog.close();

        menuScreen.hidden = true;
        gameScreen.hidden = false;
        body.classList.add('is-playing');
        resetGame();
        gameRunning = true;
        scheduleLoop();
        canvas.focus({ preventScroll: true });
    };

    const togglePause = () => {
        if (!gameRunning) return;
        gamePaused = !gamePaused;
        pauseBtn.setAttribute('aria-pressed', String(gamePaused));
        pauseLabel.textContent = gamePaused ? 'Resume' : 'Pause';
        pauseBadge.hidden = !gamePaused;
        boardStatus.textContent = gamePaused ? 'Paused' : 'Live';

        if (gamePaused) stopLoop();
        else scheduleLoop();
    };

    const backToMenu = () => {
        gameRunning = false;
        gamePaused = false;
        stopLoop();
        if (gameOverDialog.open) gameOverDialog.close();
        else if (gameOverDialog.hasAttribute('open')) gameOverDialog.removeAttribute('open');
        gameScreen.hidden = true;
        menuScreen.hidden = false;
        body.classList.remove('is-playing');
        pauseBadge.hidden = true;
        pauseBtn.disabled = false;
        pauseBtn.setAttribute('aria-pressed', 'false');
        pauseLabel.textContent = 'Pause';
        boardStatus.textContent = 'Live';
        renderScoreLabels();
        showMainMenu();
    };

    const changeDirection = (name) => {
        if (!gameRunning || gamePaused) return;
        const vectors = {
            up: { x: 0, y: -1 },
            down: { x: 0, y: 1 },
            left: { x: -1, y: 0 },
            right: { x: 1, y: 0 }
        };
        const candidate = vectors[name];
        if (!candidate) return;

        const base = directionQueue.length ? directionQueue[directionQueue.length - 1] : direction;
        const same = candidate.x === base.x && candidate.y === base.y;
        const opposite = candidate.x === -base.x && candidate.y === -base.y;
        if (same || opposite) return;
        if (directionQueue.length < 2) directionQueue.push(candidate);
    };

    openButtons.forEach((button) => {
        button.addEventListener('click', () => showView(button.dataset.open));
    });

    backButtons.forEach((button) => {
        button.addEventListener('click', showMainMenu);
    });

    levelButtons.forEach((button) => {
        button.addEventListener('click', () => setDifficulty(button.dataset.level));
    });

    themeButtons.forEach((button) => {
        button.addEventListener('click', () => applyBoardTheme(button.dataset.boardTheme, true));
    });

    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    menuBtn.addEventListener('click', backToMenu);
    restartBtn.addEventListener('click', startGame);
    menuFromDialog.addEventListener('click', backToMenu);

    dpadButtons.forEach((button) => {
        button.addEventListener('click', () => changeDirection(button.dataset.dir));
    });

    gameOverDialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        backToMenu();
    });

    document.addEventListener('keydown', (event) => {
        if (gameOverDialog.open) return;

        const key = event.key;
        const lower = key.toLowerCase();

        if (!gameScreen.hidden) {
            const keyMap = {
                arrowup: 'up',
                arrowdown: 'down',
                arrowleft: 'left',
                arrowright: 'right',
                w: 'up',
                a: 'left',
                s: 'down',
                d: 'right'
            };
            const dir = keyMap[lower];

            if (dir) {
                event.preventDefault();
                changeDirection(dir);
                return;
            }

            if (key === 'Escape' || lower === 'p') {
                if (gameRunning) {
                    event.preventDefault();
                    togglePause();
                }
                return;
            }
        }

        if (!menuScreen.hidden) {
            if (key === 'Escape' && currentView !== 'main') {
                event.preventDefault();
                showMainMenu();
                return;
            }
            if (key === 'Enter' && currentView === 'main' && !event.target.closest('button, a, [role="button"]')) {
                event.preventDefault();
                startGame();
            }
        }
    });

    canvas.addEventListener('touchstart', (event) => {
        const touch = event.changedTouches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    }, { passive: true });

    canvas.addEventListener('touchend', (event) => {
        if (!gameRunning || gamePaused) return;
        const touch = event.changedTouches[0];
        const diffX = touchStartX - touch.clientX;
        const diffY = touchStartY - touch.clientY;

        if (Math.abs(diffX) < 24 && Math.abs(diffY) < 24) return;

        if (Math.abs(diffX) > Math.abs(diffY)) {
            changeDirection(diffX > 0 ? 'left' : 'right');
        } else {
            changeDirection(diffY > 0 ? 'up' : 'down');
        }
    }, { passive: true });

    window.addEventListener('blur', () => {
        if (gameRunning && !gamePaused) togglePause();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && gameRunning && !gamePaused) togglePause();
    });

    window.addEventListener('pageshow', renderScoreLabels);

    if (reduceMotion.matches) {
        canvas.style.cursor = 'default';
    }

    applyBoardTheme(boardTheme);
    renderLevelState();
    resetGame();
    gameRunning = false;
    boardStatus.textContent = 'Ready';
    draw();
})();
