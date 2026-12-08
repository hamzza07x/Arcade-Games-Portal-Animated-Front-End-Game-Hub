/* ==========================================================================
   Breakout
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-best-breakout';
    const W = 800;
    const H = 560;
    const PADDLE_W = 118;
    const PADDLE_H = 14;
    const PADDLE_Y = H - 46;
    const BALL_R = 8;

    const canvas = document.getElementById('breakoutCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const els = {
        score: document.querySelector('[data-score]'),
        level: document.querySelector('[data-level]'),
        lives: document.querySelector('[data-lives]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        pause: document.querySelector('[data-pause]'),
        pauseLabel: document.querySelector('[data-pause-label]'),
        restart: document.querySelector('[data-restart]'),
        launch: document.querySelector('[data-launch]'),
        overlay: document.getElementById('breakoutOverlay'),
        overlayEyebrow: document.getElementById('breakoutOverlayEyebrow'),
        overlayTitle: document.getElementById('breakoutOverlayTitle'),
        overlayText: document.getElementById('breakoutOverlayText'),
        overlayStats: document.getElementById('breakoutOverlayStats'),
        overlayScore: document.querySelector('[data-overlay-score]'),
        overlayLevel: document.querySelector('[data-overlay-level]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('breakoutOverlayHint')
    };

    const COLORS = ['#ff8a70', '#f3b36b', '#f0dc9a', '#9de0b5', '#98c8ff', '#d5a6ff', '#ffb0cf'];

    const state = {
        running: false,
        paused: false,
        over: false,
        score: 0,
        lives: 3,
        level: 1,
        best: A.readBest(BEST_KEY) || 0
    };

    const paddle = { x: W / 2, y: PADDLE_Y, w: PADDLE_W, h: PADDLE_H };
    const ball = { x: W / 2, y: PADDLE_Y - BALL_R - 2, vx: 0, vy: 0, speed: 410, stuck: true };
    const keys = new Set();
    let bricks = [];
    let overlayAction = startGame;
    let lastTime = 0;

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    /* ---------------------------------------------------------------------
       Bricks and ball
       --------------------------------------------------------------------- */

    function buildBricks() {
        bricks = [];
        const rows = Math.min(7, 4 + state.level);
        const cols = 10;
        const margin = 56;
        const gapX = 6;
        const gapY = 6;
        const rowH = 22;
        const top = 74;
        const width = (W - margin * 2 - gapX * (cols - 1)) / cols;

        for (let row = 0; row < rows; row += 1) {
            for (let col = 0; col < cols; col += 1) {
                bricks.push({
                    x: margin + col * (width + gapX),
                    y: top + row * (rowH + gapY),
                    w: width,
                    h: rowH,
                    row,
                    rows,
                    color: COLORS[row % COLORS.length],
                    value: 10 * (rows - row) + (state.level - 1) * 5
                });
            }
        }
    }

    function resetBall() {
        ball.stuck = true;
        ball.vx = 0;
        ball.vy = 0;
        ball.speed = 410 + (state.level - 1) * 26;
        ball.x = paddle.x;
        ball.y = PADDLE_Y - BALL_R - 2;
        updateControls();
    }

    function launchBall() {
        if (!state.running || state.paused || state.over || !ball.stuck) return;
        ball.stuck = false;
        const angle = (Math.random() * 1.1 - .55);
        ball.vx = Math.sin(angle) * ball.speed;
        ball.vy = -Math.cos(angle) * ball.speed;
        updateControls();
        A.vibrate(8);
    }

    function updateHud() {
        if (els.score) els.score.textContent = String(state.score);
        if (els.level) els.level.textContent = String(state.level);
        if (els.lives) els.lives.textContent = String(state.lives);
        const displayBest = Math.max(state.best, state.score);
        const bestLabel = displayBest > 0 ? displayBest.toLocaleString('en-US') : '—';
        if (els.best) els.best.textContent = bestLabel;
        if (els.bestSide) els.bestSide.textContent = state.best > 0 ? state.best.toLocaleString('en-US') : '—';
        const record = state.score > state.best && state.score > 0;
        els.best?.classList.toggle('is-record', record);
        els.bestSide?.classList.toggle('is-record', record);
        if (els.overlayScore) els.overlayScore.textContent = String(state.score);
        if (els.overlayLevel) els.overlayLevel.textContent = String(state.level);
    }

    function updateControls() {
        if (els.launch) els.launch.disabled = !(state.running && !state.paused && ball.stuck && !state.over);
        if (els.pause) els.pause.disabled = !state.running || state.over;
    }

    function loseLife() {
        state.lives -= 1;
        updateHud();
        if (state.lives <= 0) {
            endGame();
            return;
        }
        resetBall();
        A.vibrate([20, 40, 20]);
        A.toast(`${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left`);
    }

    function nextLevel() {
        state.level += 1;
        state.score += 250;
        buildBricks();
        resetBall();
        updateHud();
        A.toast(`Level ${state.level} — wall rebuilt`);
        A.vibrate([10, 30, 10]);
    }

    /* ---------------------------------------------------------------------
       Overlay and match flow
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
        overlayAction = startGame;
        showOverlay({
            eyebrow: 'Classic Arcade',
            title: 'Bring down the wall.',
            text: 'Move the paddle with arrows or the mouse. Launch with Space or a tap, and do not let the ball fall.',
            primary: 'Start game',
            secondary: '',
            hint: 'Press Enter to start',
            stats: false
        });
    }

    function showPause() {
        overlayAction = togglePause;
        showOverlay({
            eyebrow: 'Paused',
            title: 'Paddle at rest.',
            text: 'The wall is not going anywhere. Resume when you are ready to return.',
            primary: 'Resume',
            secondary: 'Restart game',
            hint: 'Press P or Escape to resume',
            stats: true
        });
        if (els.overlaySecondary) els.overlaySecondary.onclick = () => startGame();
    }

    function startGame() {
        state.score = 0;
        state.lives = 3;
        state.level = 1;
        state.running = true;
        state.paused = false;
        state.over = false;
        paddle.x = W / 2;
        buildBricks();
        resetBall();
        if (els.pauseLabel) els.pauseLabel.textContent = 'Pause';
        hideOverlay();
        updateHud();
        updateControls();
    }

    function togglePause() {
        if (!state.running || state.over) return;
        state.paused = !state.paused;
        if (els.pauseLabel) els.pauseLabel.textContent = state.paused ? 'Resume' : 'Pause';
        if (state.paused) showPause();
        else hideOverlay();
        updateControls();
    }

    function endGame() {
        state.running = false;
        state.over = true;
        state.paused = false;
        const result = A.writeBest(BEST_KEY, state.score);
        state.best = result.best || state.best;
        if (result.isRecord) A.toast('New personal best');
        updateHud();
        updateControls();
        overlayAction = startGame;
        showOverlay({
            eyebrow: result.isRecord ? 'New personal best' : 'Run over',
            title: 'The last ball is gone.',
            text: `You reached level ${state.level} with ${state.score.toLocaleString('en-US')} points.`,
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
    }

    /* ---------------------------------------------------------------------
       Physics
       --------------------------------------------------------------------- */

    const circleHitsRect = (rect) => {
        const closestX = clamp(ball.x, rect.x, rect.x + rect.w);
        const closestY = clamp(ball.y, rect.y, rect.y + rect.h);
        const dx = ball.x - closestX;
        const dy = ball.y - closestY;
        return dx * dx + dy * dy <= BALL_R * BALL_R;
    };

    const hitBrick = () => {
        for (let index = 0; index < bricks.length; index += 1) {
            const brick = bricks[index];
            if (!circleHitsRect(brick)) continue;

            const fromLeft = Math.abs(ball.x + BALL_R - brick.x);
            const fromRight = Math.abs(brick.x + brick.w - (ball.x - BALL_R));
            const fromTop = Math.abs(ball.y + BALL_R - brick.y);
            const fromBottom = Math.abs(brick.y + brick.h - (ball.y - BALL_R));
            const horizontal = Math.min(fromLeft, fromRight);
            const vertical = Math.min(fromTop, fromBottom);

            if (horizontal < vertical) {
                if (ball.x < brick.x + brick.w / 2) {
                    ball.x = brick.x - BALL_R - .5;
                    ball.vx = -Math.abs(ball.vx);
                } else {
                    ball.x = brick.x + brick.w + BALL_R + .5;
                    ball.vx = Math.abs(ball.vx);
                }
            } else if (ball.y < brick.y + brick.h / 2) {
                ball.y = brick.y - BALL_R - .5;
                ball.vy = -Math.abs(ball.vy);
            } else {
                ball.y = brick.y + brick.h + BALL_R + .5;
                ball.vy = Math.abs(ball.vy);
            }

            state.score += brick.value;
            bricks.splice(index, 1);
            updateHud();
            A.vibrate(4);
            if (!bricks.length) nextLevel();
            return true;
        }
        return false;
    };

    const updatePaddle = (dt) => {
        let direction = 0;
        if (keys.has('ArrowLeft') || keys.has('a')) direction -= 1;
        if (keys.has('ArrowRight') || keys.has('d')) direction += 1;
        if (direction) paddle.x = clamp(paddle.x + direction * 560 * dt, paddle.w / 2 + 8, W - paddle.w / 2 - 8);
        if (ball.stuck) {
            ball.x = paddle.x;
            ball.y = PADDLE_Y - BALL_R - 2;
        }
    };

    const updateBall = (dt) => {
        if (ball.stuck) return;

        const distance = Math.hypot(ball.vx, ball.vy) * dt;
        const steps = Math.max(1, Math.ceil(distance / 6));
        const stepDt = dt / steps;

        for (let step = 0; step < steps; step += 1) {
            ball.x += ball.vx * stepDt;
            ball.y += ball.vy * stepDt;

            if (ball.x - BALL_R < 8) {
                ball.x = 8 + BALL_R;
                ball.vx = Math.abs(ball.vx);
            } else if (ball.x + BALL_R > W - 8) {
                ball.x = W - 8 - BALL_R;
                ball.vx = -Math.abs(ball.vx);
            }

            if (ball.y - BALL_R < 8) {
                ball.y = 8 + BALL_R;
                ball.vy = Math.abs(ball.vy);
            }

            if (ball.vy > 0 && circleHitsRect(paddle)) {
                const offset = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1);
                const angle = offset * 1.08;
                ball.speed = Math.min(760, ball.speed * 1.025);
                ball.vx = Math.sin(angle) * ball.speed;
                ball.vy = -Math.cos(angle) * ball.speed;
                ball.y = PADDLE_Y - BALL_R - 1;
                A.vibrate(3);
            }

            if (hitBrick()) {
                if (ball.stuck) return;
                continue;
            }

            if (ball.y - BALL_R > H) {
                loseLife();
                return;
            }
        }
    };

    /* ---------------------------------------------------------------------
       Drawing
       --------------------------------------------------------------------- */

    const rounded = (x, y, w, h, r) => {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    };

    const draw = () => {
        const background = ctx.createLinearGradient(0, 0, 0, H);
        background.addColorStop(0, '#08130d');
        background.addColorStop(.65, '#050c08');
        background.addColorStop(1, '#08110d');
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(197, 235, 209, .045)';
        ctx.lineWidth = 1;
        for (let x = 32; x < W; x += 32) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        }

        bricks.forEach((brick) => {
            ctx.fillStyle = brick.color;
            rounded(brick.x, brick.y, brick.w, brick.h, 5);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, .28)';
            rounded(brick.x + 3, brick.y + 3, brick.w - 6, 2.5, 1.25);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 0, 0, .18)';
            ctx.lineWidth = 1;
            rounded(brick.x + .5, brick.y + .5, brick.w - 1, brick.h - 1, 5);
            ctx.stroke();
        });

        ctx.strokeStyle = 'rgba(197, 235, 209, .12)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(8, 8.5);
        ctx.lineTo(W - 8, 8.5);
        ctx.stroke();

        const paddleGradient = ctx.createLinearGradient(paddle.x - paddle.w / 2, 0, paddle.x + paddle.w / 2, 0);
        paddleGradient.addColorStop(0, '#c8bca2');
        paddleGradient.addColorStop(.5, '#fbf2df');
        paddleGradient.addColorStop(1, '#c8bca2');
        ctx.shadowColor = 'rgba(240, 226, 194, .35)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = paddleGradient;
        rounded(paddle.x - paddle.w / 2, paddle.y, paddle.w, paddle.h, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, .4)';
        rounded(paddle.x - paddle.w / 2 + 8, paddle.y + 3, paddle.w - 16, 2.5, 1);
        ctx.fill();

        ctx.shadowColor = 'rgba(168, 245, 195, .8)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#b9f6cb';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, .75)';
        ctx.beginPath();
        ctx.arc(ball.x - 2.5, ball.y - 2.5, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = 'center';
        if (ball.stuck && state.running && !state.paused) {
            ctx.fillStyle = 'rgba(185, 246, 203, .62)';
            ctx.font = '600 11px "Inter", sans-serif';
            ctx.fillText('PRESS SPACE OR TAP TO LAUNCH', W / 2, H - 82);
        }

        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(197, 235, 209, .18)';
        ctx.font = '600 12px "Inter", sans-serif';
        ctx.fillText(`LEVEL ${state.level}`, W - 24, 36);
    };

    /* ---------------------------------------------------------------------
       Loop
       --------------------------------------------------------------------- */

    const loop = (time) => {
        if (!lastTime) lastTime = time;
        const dt = Math.min(.033, (time - lastTime) / 1000);
        lastTime = time;

        if (state.running && !state.paused && !state.over) {
            updatePaddle(dt);
            updateBall(dt);
        }

        draw();
        window.requestAnimationFrame(loop);
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    const setPaddleFromPointer = (event) => {
        if (!state.running || state.paused || state.over) return;
        const rect = canvas.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width * W;
        paddle.x = clamp(x, paddle.w / 2 + 8, W - paddle.w / 2 - 8);
        if (ball.stuck) {
            ball.x = paddle.x;
            ball.y = PADDLE_Y - BALL_R - 2;
        }
    };

    canvas.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch' && event.buttons === 0) return;
        setPaddleFromPointer(event);
    });

    canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        setPaddleFromPointer(event);
        launchBall();
    });

    canvas.addEventListener('contextmenu', (event) => event.preventDefault());

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && els.overlay?.classList.contains('is-visible')) {
            if (event.target.closest?.('.g-overlay button')) return;
            event.preventDefault();
            overlayAction();
            return;
        }

        if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
            if (state.running && !state.over) {
                event.preventDefault();
                togglePause();
            }
            return;
        }

        if (event.key === ' ' || event.key === 'Enter') {
            if (state.running && !state.paused && ball.stuck) {
                event.preventDefault();
                launchBall();
            }
            return;
        }

        if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(event.key)) {
            if (state.running && !state.paused) {
                event.preventDefault();
                keys.add(event.key.toLowerCase());
            }
        }
    });

    document.addEventListener('keyup', (event) => {
        keys.delete(event.key.toLowerCase());
    });

    window.addEventListener('blur', () => keys.clear());

    els.overlayPrimary?.addEventListener('click', () => overlayAction());
    els.launch?.addEventListener('click', launchBall);
    els.pause?.addEventListener('click', togglePause);
    els.restart?.addEventListener('click', startGame);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && state.running && !state.paused && !state.over) togglePause();
    });

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY) || state.best;
        updateHud();
    });

    /* ---------------------------------------------------------------------
       Init
       --------------------------------------------------------------------- */

    buildBricks();
    updateHud();
    updateControls();
    draw();
    showStart();
    window.requestAnimationFrame(loop);
})();
