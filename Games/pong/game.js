/* ==========================================================================
   Pong
   ========================================================================== */

(() => {
    'use strict';

    const A = window.ArcadeGame;
    const BEST_KEY = 'arcade-wins-pong';
    const W = 880;
    const H = 520;
    const PADDLE_W = 14;
    const PADDLE_H = 96;
    const MARGIN = 32;
    const BALL_R = 9;
    const TARGET = 7;

    const canvas = document.getElementById('pongCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const els = {
        scoreLeft: document.querySelector('[data-score-left]'),
        scoreRight: document.querySelector('[data-score-right]'),
        leftLabel: document.querySelector('[data-left-label]'),
        rightLabel: document.querySelector('[data-right-label]'),
        best: document.querySelector('[data-best]'),
        bestSide: document.querySelector('[data-best-side]'),
        pause: document.querySelector('[data-pause]'),
        pauseLabel: document.querySelector('[data-pause-label]'),
        restart: document.querySelector('[data-restart]'),
        modes: Array.from(document.querySelectorAll('[data-mode]')),
        overlay: document.getElementById('pongOverlay'),
        overlayEyebrow: document.getElementById('pongOverlayEyebrow'),
        overlayTitle: document.getElementById('pongOverlayTitle'),
        overlayText: document.getElementById('pongOverlayText'),
        overlayStats: document.getElementById('pongOverlayStats'),
        overlayLeft: document.querySelector('[data-overlay-left]'),
        overlayRight: document.querySelector('[data-overlay-right]'),
        overlayPrimary: document.querySelector('[data-overlay-primary]'),
        overlaySecondary: document.querySelector('[data-overlay-secondary]'),
        overlayHint: document.getElementById('pongOverlayHint')
    };

    const state = {
        mode: 'cpu',
        running: false,
        paused: false,
        over: false,
        leftScore: 0,
        rightScore: 0,
        serveDelay: 0,
        serveDirection: Math.random() < .5 ? -1 : 1,
        best: A.readBest(BEST_KEY) || 0
    };

    const left = { y: H / 2, speed: 430 };
    const right = { y: H / 2, speed: 430 };
    const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: 400 };
    const keys = new Set();
    const drags = new Map();
    let cpuBias = 0;
    let overlayAction = startMatch;
    let lastTime = 0;

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    /* ---------------------------------------------------------------------
       Match flow
       --------------------------------------------------------------------- */

    function resetPositions() {
        left.y = H / 2;
        right.y = H / 2;
        ball.x = W / 2;
        ball.y = H / 2;
        ball.vx = 0;
        ball.vy = 0;
        ball.speed = 400;
        state.serveDelay = 0;
    }

    function serve(direction) {
        const angle = (Math.random() * .8 - .4);
        ball.speed = Math.min(520, ball.speed + 30);
        ball.vx = Math.cos(angle) * ball.speed * direction;
        ball.vy = Math.sin(angle) * ball.speed;
        state.serveDelay = 0;
    }

    function beginServe(direction) {
        state.serveDirection = direction;
        ball.x = W / 2;
        ball.y = H / 2;
        ball.vx = 0;
        ball.vy = 0;
        state.serveDelay = .85;
    }

    function updateHud() {
        if (els.scoreLeft) els.scoreLeft.textContent = String(state.leftScore);
        if (els.scoreRight) els.scoreRight.textContent = String(state.rightScore);
        if (els.overlayLeft) els.overlayLeft.textContent = String(state.leftScore);
        if (els.overlayRight) els.overlayRight.textContent = String(state.rightScore);
        const bestLabel = state.best > 0 ? String(state.best) : '—';
        if (els.best) els.best.textContent = bestLabel;
        if (els.bestSide) els.bestSide.textContent = bestLabel;
        if (els.leftLabel) els.leftLabel.textContent = state.mode === 'cpu' ? 'You' : 'Player 1';
        if (els.rightLabel) els.rightLabel.textContent = state.mode === 'cpu' ? 'CPU' : 'Player 2';
        els.modes.forEach((button) => {
            const active = button.getAttribute('data-mode') === state.mode;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }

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
        overlayAction = startMatch;
        if (els.pause) els.pause.disabled = true;
        showOverlay({
            eyebrow: 'Classic Arcade',
            title: 'The court is ready.',
            text: state.mode === 'cpu'
                ? 'Move with W/S or the arrow keys. Drag on the court with a mouse or thumb.'
                : 'Player 1 uses W/S. Player 2 uses the arrow keys. Both can drag on their half.',
            primary: 'Start match',
            secondary: '',
            hint: 'Press Enter to serve',
            stats: false
        });
    }

    function showPause() {
        overlayAction = togglePause;
        showOverlay({
            eyebrow: 'Paused',
            title: 'Rally on hold.',
            text: 'The ball is not going anywhere. Resume when both paddles are ready.',
            primary: 'Resume',
            secondary: 'Restart match',
            hint: 'Press P or Escape to resume',
            stats: true
        });
        if (els.overlaySecondary) els.overlaySecondary.onclick = () => startMatch();
    }

    function startMatch() {
        state.leftScore = 0;
        state.rightScore = 0;
        state.running = true;
        state.paused = false;
        state.over = false;
        cpuBias = 0;
        resetPositions();
        if (els.pause) els.pause.disabled = false;
        if (els.pauseLabel) els.pauseLabel.textContent = 'Pause';
        hideOverlay();
        updateHud();
        beginServe(Math.random() < .5 ? -1 : 1);
    }

    function togglePause() {
        if (!state.running || state.over) return;
        state.paused = !state.paused;
        if (els.pauseLabel) els.pauseLabel.textContent = state.paused ? 'Resume' : 'Pause';
        if (state.paused) showPause();
        else hideOverlay();
    }

    function endMatch() {
        state.running = false;
        state.over = true;
        if (els.pause) els.pause.disabled = true;
        const playerWon = state.leftScore > state.rightScore;
        let record = false;
        if (state.mode === 'cpu' && playerWon) {
            const result = A.writeBest(BEST_KEY, state.best + 1);
            state.best = result.best || state.best;
            record = result.isRecord;
            if (record) A.toast('New CPU win record');
        }
        updateHud();

        const resultText = state.mode === 'cpu'
            ? (playerWon ? 'You beat the CPU. The court is yours.' : 'The CPU took this one. Ask for a rematch.')
            : `${playerWon ? 'Player 1' : 'Player 2'} takes the match.`;
        overlayAction = startMatch;
        showOverlay({
            eyebrow: record ? 'New personal best' : 'Match complete',
            title: state.mode === 'cpu'
                ? (playerWon ? 'You win the match.' : 'CPU wins the match.')
                : `${playerWon ? 'Player 1' : 'Player 2'} wins.`,
            text: `${resultText} Final score ${state.leftScore}–${state.rightScore}.`,
            primary: 'Rematch',
            secondary: 'Back to arcade',
            hint: 'Press Enter for a rematch',
            stats: true
        });
        if (els.overlaySecondary) {
            els.overlaySecondary.onclick = () => {
                window.location.assign('../../index.html#games');
            };
        }
    }

    /* ---------------------------------------------------------------------
       Simulation
       --------------------------------------------------------------------- */

    const paddleRect = (side) => {
        const paddle = side === 'left' ? left : right;
        const x = side === 'left' ? MARGIN : W - MARGIN - PADDLE_W;
        return { x, y: paddle.y - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H };
    };

    const movePaddle = (side, y) => {
        const paddle = side === 'left' ? left : right;
        paddle.y = clamp(y, PADDLE_H / 2 + 8, H - PADDLE_H / 2 - 8);
    };

    const scorePoint = (side) => {
        if (side === 'left') {
            state.leftScore += 1;
            beginServe(1);
        } else {
            state.rightScore += 1;
            beginServe(-1);
        }
        updateHud();
        A.vibrate(side === 'left' ? [12, 30, 12] : 14);
        if (state.leftScore >= TARGET || state.rightScore >= TARGET) endMatch();
    };

    const collidePaddle = (side) => {
        const rect = paddleRect(side);
        const closestX = clamp(ball.x, rect.x, rect.x + rect.w);
        const closestY = clamp(ball.y, rect.y, rect.y + rect.h);
        const dx = ball.x - closestX;
        const dy = ball.y - closestY;
        if (dx * dx + dy * dy > BALL_R * BALL_R) return false;

        const movingToward = side === 'left' ? ball.vx < 0 : ball.vx > 0;
        if (!movingToward) return false;

        ball.speed = Math.min(840, ball.speed * 1.055 + 12);
        const paddleCenter = rect.y + rect.h / 2;
        const offset = clamp((ball.y - paddleCenter) / (rect.h / 2), -1, 1);
        const angle = offset * 1.02;
        const direction = side === 'left' ? 1 : -1;
        ball.vx = Math.cos(angle) * ball.speed * direction;
        ball.vy = Math.sin(angle) * ball.speed + (Math.random() * 20 - 10);
        ball.x = side === 'left'
            ? rect.x + rect.w + BALL_R + .5
            : rect.x - BALL_R - .5;
        cpuBias = Math.random() * 90 - 45;
        A.vibrate(6);
        return true;
    };

    const updatePaddles = (dt) => {
        let leftDir = 0;
        let rightDir = 0;

        if (keys.has('w') || keys.has('W')) leftDir -= 1;
        if (keys.has('s') || keys.has('S')) leftDir += 1;
        if (keys.has('ArrowUp')) {
            if (state.mode === 'cpu') leftDir -= 1;
            else rightDir -= 1;
        }
        if (keys.has('ArrowDown')) {
            if (state.mode === 'cpu') leftDir += 1;
            else rightDir += 1;
        }

        left.y = clamp(left.y + leftDir * left.speed * dt, PADDLE_H / 2 + 8, H - PADDLE_H / 2 - 8);

        if (state.mode === 'cpu') {
            let target = H / 2;
            if (ball.vx > 0 && ball.x > W * .28) {
                target = ball.y + cpuBias;
                target += Math.sin(performance.now() / 900) * 12;
            }
            const diff = target - right.y;
            const step = clamp(diff, -315 * dt, 315 * dt);
            right.y = clamp(right.y + step, PADDLE_H / 2 + 8, H - PADDLE_H / 2 - 8);
        } else {
            right.y = clamp(right.y + rightDir * right.speed * dt, PADDLE_H / 2 + 8, H - PADDLE_H / 2 - 8);
        }
    };

    const updateBall = (dt) => {
        if (state.serveDelay > 0) {
            state.serveDelay -= dt;
            if (state.serveDelay <= 0) serve(state.serveDirection);
            return;
        }

        const distance = Math.hypot(ball.vx, ball.vy) * dt;
        const steps = Math.max(1, Math.ceil(distance / 7));
        const stepDt = dt / steps;

        for (let step = 0; step < steps; step += 1) {
            ball.x += ball.vx * stepDt;
            ball.y += ball.vy * stepDt;

            if (ball.y - BALL_R < 0) {
                ball.y = BALL_R;
                ball.vy = Math.abs(ball.vy);
            } else if (ball.y + BALL_R > H) {
                ball.y = H - BALL_R;
                ball.vy = -Math.abs(ball.vy);
            }

            if (collidePaddle('left') || collidePaddle('right')) break;

            if (ball.x < -BALL_R - 6) {
                scorePoint('right');
                return;
            }
            if (ball.x > W + BALL_R + 6) {
                scorePoint('left');
                return;
            }
        }
    };

    /* ---------------------------------------------------------------------
       Rendering
       --------------------------------------------------------------------- */

    const rounded = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    };

    const draw = () => {
        const gradient = ctx.createLinearGradient(0, 0, W, H);
        gradient.addColorStop(0, '#08150f');
        gradient.addColorStop(.55, '#050c08');
        gradient.addColorStop(1, '#08130e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = 'rgba(197, 235, 209, .05)';
        ctx.lineWidth = 1;
        for (let x = 40; x < W; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        }
        for (let y = 40; y < H; y += 40) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(W, y);
            ctx.stroke();
        }

        ctx.setLineDash([12, 14]);
        ctx.strokeStyle = 'rgba(197, 235, 209, .2)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(W / 2, 34);
        ctx.lineTo(W / 2, H - 34);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '600 34px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(226, 243, 232, .12)';
        ctx.fillText(String(state.leftScore), W / 2 - 84, 79);
        ctx.fillText(String(state.rightScore), W / 2 + 84, 79);

        ctx.font = '600 10px "Inter", sans-serif';
        ctx.letterSpacing = '3px';
        ctx.fillStyle = 'rgba(163, 187, 170, .5)';
        ctx.fillText(state.mode === 'cpu' ? 'YOU' : 'P1', 68, 34);
        ctx.fillText(state.mode === 'cpu' ? 'CPU' : 'P2', W - 68, 34);
        ctx.letterSpacing = '0px';

        ctx.strokeStyle = 'rgba(197, 235, 209, .1)';
        ctx.lineWidth = 2;
        rounded(MARGIN, 22, W - MARGIN * 2, H - 44, 18);
        ctx.stroke();

        const drawPaddle = (side) => {
            const rect = paddleRect(side);
            const isLeft = side === 'left';
            const fill = isLeft
                ? (() => {
                    const g = ctx.createLinearGradient(rect.x, 0, rect.x + rect.w, 0);
                    g.addColorStop(0, '#f3e9d2');
                    g.addColorStop(1, '#c8ba9f');
                    return g;
                })()
                : 'rgba(255, 141, 112, .94)';
            ctx.shadowColor = isLeft ? 'rgba(238, 229, 205, .3)' : 'rgba(255, 120, 90, .35)';
            ctx.shadowBlur = 18;
            ctx.fillStyle = fill;
            rounded(rect.x, rect.y, rect.w, rect.h, 7);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(255, 255, 255, .2)';
            rounded(rect.x + 3, rect.y + 5, 3, rect.h - 10, 2);
            ctx.fill();
        };

        drawPaddle('left');
        drawPaddle('right');

        if (state.running && state.serveDelay <= 0) {
            ctx.shadowColor = 'rgba(168, 245, 195, .8)';
            ctx.shadowBlur = 26;
            ctx.fillStyle = '#b9f6cb';
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(255, 255, 255, .75)';
            ctx.beginPath();
            ctx.arc(ball.x - 2.5, ball.y - 2.5, 2.4, 0, Math.PI * 2);
            ctx.fill();
        } else if (state.running) {
            ctx.fillStyle = 'rgba(185, 246, 203, .72)';
            ctx.font = '600 13px "Inter", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('GET READY', W / 2, H / 2 + 5);
            ctx.strokeStyle = 'rgba(185, 246, 203, .45)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(W / 2, H / 2, 19, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.fillStyle = 'rgba(197, 235, 209, .16)';
        ctx.font = '600 9px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FIRST TO SEVEN', W / 2, H - 11);
    };

    /* ---------------------------------------------------------------------
       Loop
       --------------------------------------------------------------------- */

    const loop = (time) => {
        if (!lastTime) lastTime = time;
        const dt = Math.min(.033, (time - lastTime) / 1000);
        lastTime = time;

        if (state.running && !state.paused && !state.over) {
            updatePaddles(dt);
            updateBall(dt);
        }

        draw();
        window.requestAnimationFrame(loop);
    };

    /* ---------------------------------------------------------------------
       Input
       --------------------------------------------------------------------- */

    const canvasPoint = (event) => {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (event.clientX - rect.left) / rect.width * W,
            y: (event.clientY - rect.top) / rect.height * H
        };
    };

    canvas.addEventListener('pointerdown', (event) => {
        if (!state.running || state.paused || state.over) return;
        event.preventDefault();
        canvas.setPointerCapture?.(event.pointerId);
        const point = canvasPoint(event);
        const side = state.mode === 'cpu' || point.x < W / 2 ? 'left' : 'right';
        drags.set(event.pointerId, side);
        movePaddle(side, point.y);
    });

    canvas.addEventListener('pointermove', (event) => {
        if (!drags.has(event.pointerId)) return;
        const side = drags.get(event.pointerId);
        const point = canvasPoint(event);
        movePaddle(side, point.y);
    });

    const endDrag = (event) => {
        drags.delete(event.pointerId);
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);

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

        if (['w', 'W', 's', 'S', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
            if (state.running && !state.paused) {
                event.preventDefault();
                keys.add(event.key === 'W' ? 'w' : event.key === 'S' ? 's' : event.key);
            }
        }
    });

    document.addEventListener('keyup', (event) => {
        keys.delete(event.key === 'W' ? 'w' : event.key === 'S' ? 's' : event.key);
    });

    els.modes.forEach((button) => {
        button.addEventListener('click', () => {
            const mode = button.getAttribute('data-mode') || 'cpu';
            if (mode === state.mode) return;
            state.mode = mode;
            state.running = false;
            state.paused = false;
            state.over = false;
            state.leftScore = 0;
            state.rightScore = 0;
            resetPositions();
            updateHud();
            showStart();
        });
    });

    els.overlayPrimary?.addEventListener('click', () => overlayAction());
    els.pause?.addEventListener('click', togglePause);
    els.restart?.addEventListener('click', startMatch);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && state.running && !state.paused && !state.over) togglePause();
    });

    window.addEventListener('blur', () => keys.clear());

    window.addEventListener('pageshow', () => {
        state.best = A.readBest(BEST_KEY) || state.best;
        updateHud();
    });

    updateHud();
    draw();
    showStart();
    window.requestAnimationFrame(loop);
})();
