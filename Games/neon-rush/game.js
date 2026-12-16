/* ==========================================================================
   NEON RUSH — run controller
   Handles levels, input, spawning, collisions, scoring, HUD, audio, sharing
   and the attract / play / pause / end state machine.
   ========================================================================== */

import { createWorld, LANES } from './world.js';
import { createAudio } from './audio.js';

const LEVELS = [
    {
        number: '01',
        name: 'City Drive',
        duration: 35,
        minSpeed: 27,
        maxSpeed: 36,
        spawn: [1.85, 2.4],
        doubleChance: .18,
        orbs: 5,
        banner: '35 seconds · collect energy · stay alive'
    },
    {
        number: '02',
        name: 'Neon Velocity',
        duration: 40,
        minSpeed: 39,
        maxSpeed: 49,
        spawn: [1.5, 1.95],
        doubleChance: .46,
        orbs: 4,
        banner: '40 seconds · faster traffic · tighter gaps'
    },
    {
        number: '03',
        name: 'Cyber Overdrive',
        duration: 45,
        minSpeed: 51,
        maxSpeed: 63,
        spawn: [1.25, 1.65],
        doubleChance: .68,
        orbs: 3,
        banner: '45 seconds · maximum velocity · no margin'
    }
];

const BEST_KEY = 'arcade-best-neon-rush';
const MUTE_KEY = 'arcade-muted-neon-rush';
const PLAYER_LIMIT = 4.42;
const PLAYER_LIMIT_PORTRAIT = 3.55;
const PLAYER_HALF_DEPTH = .62;
const HUD_INTERVAL = .1;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rand = (min, max) => min + Math.random() * (max - min);
const expApproach = (rate, dt) => 1 - Math.exp(-rate * dt);
const canVibrate = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const playerLimit = () => (window.innerHeight > window.innerWidth ? PLAYER_LIMIT_PORTRAIT : PLAYER_LIMIT);
const clampPlayerX = (value) => clamp(value, -playerLimit(), playerLimit());
const courseParams = new URLSearchParams(window.location.search);
const testMode = courseParams.has('test');

const storage = {
    get(key, fallback = null) {
        try {
            const value = window.localStorage.getItem(key);
            return value === null ? fallback : value;
        } catch (error) {
            return fallback;
        }
    },
    set(key, value) {
        try {
            window.localStorage.setItem(key, value);
            return true;
        } catch (error) {
            return false;
        }
    }
};

const readBest = () => {
    const numeric = Number(storage.get(BEST_KEY));
    return Number.isFinite(numeric) && numeric > 0 ? Math.round(numeric) : 0;
};

const formatScore = (value) => Math.round(value || 0).toLocaleString('en-US');

const formatClock = (seconds) => {
    const whole = Math.max(0, Math.ceil(Number(seconds) || 0));
    return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
};

const formatBest = (value) => (value > 0 ? formatScore(value) : '—');

const dom = {
    app: document.getElementById('neonRush'),
    canvas: document.getElementById('neonCanvas'),
    startScreen: document.getElementById('startScreen'),
    pauseScreen: document.getElementById('pauseScreen'),
    endScreen: document.getElementById('endScreen'),
    boot: document.getElementById('bootScreen'),
    bootStatus: document.querySelector('[data-boot-status]'),
    bootBack: document.querySelector('[data-boot-back]'),
    startButton: document.querySelector('[data-start]'),
    startBest: document.querySelector('[data-start-best]'),
    resumeButton: document.querySelector('[data-resume]'),
    restartButton: document.querySelector('[data-restart]'),
    againButton: document.querySelector('[data-again]'),
    shareButton: document.querySelector('[data-share]'),
    shareFallback: document.querySelector('[data-share-fallback]'),
    shareText: document.querySelector('[data-share-text]'),
    shareFeedback: document.querySelector('[data-share-feedback]'),
    pauseButton: document.querySelector('[data-pause]'),
    muteButton: document.querySelector('[data-mute]'),
    touch: document.getElementById('touchControls'),
    hudScore: document.querySelector('[data-hud-score]'),
    hudTime: document.querySelector('[data-hud-time]'),
    hudLevel: document.querySelector('[data-hud-level]'),
    hudSpeed: document.querySelector('[data-hud-speed]'),
    hudBest: document.querySelector('[data-hud-best]'),
    hullPips: document.querySelector('[data-hull-pips]'),
    scorePanel: document.querySelector('.nr-stat--score'),
    hud: document.querySelector('.nr-hud'),
    banner: document.getElementById('levelBanner'),
    bannerKicker: document.querySelector('[data-banner-kicker]'),
    bannerTitle: document.querySelector('[data-banner-title]'),
    bannerSub: document.querySelector('[data-banner-sub]'),
    event: document.querySelector('[data-event]'),
    endKicker: document.querySelector('[data-end-kicker]'),
    endTitle: document.querySelector('[data-end-title]'),
    endSub: document.querySelector('[data-end-sub]'),
    finalScore: document.querySelector('[data-final-score]'),
    finalBest: document.querySelector('[data-final-best]'),
    finalLevel: document.querySelector('[data-final-level]'),
    finalOrbs: document.querySelector('[data-final-orbs]'),
    recordTag: document.querySelector('[data-record-tag]'),
    touchPad: Array.from(document.querySelectorAll('[data-touch]'))
};

let world = null;
let audio = null;
let state = 'boot';
let best = readBest();
let muted = storage.get(MUTE_KEY) === '1';
let currentLevel = 0;
let levelElapsed = 0;
let introTimer = 0;
let levelActive = false;
let speed = 10;
let playerX = 0;
let playerVX = 0;
let steerVisual = 0;
let throttleVisual = 0;
let score = 0;
let orbsCollected = 0;
let hull = 3;
let combo = 0;
let invulnerable = 0;
let spawnTimer = 1.2;
let ambientTimer = 0;
let lastGapLane = 1;
let lastBarrierLane = -1;
let transitionTimer = 0;
let transitionTargetSpeed = 20;
let transitionVictory = false;
let deathTimer = 0;
let nearMissCooldown = 0;
let finalScore = 0;
let runWasVictory = false;
let hudTimer = 0;
let hudNeedsUpdate = true;
let lastFrame = 0;
let loopRunning = false;
let frameRequest = 0;
let bannerTimer = 0;
let eventTimer = 0;
let hitFlashTimer = 0;
let scorePulseTimer = 0;
let shareOriginalMarkup = '';
let qualityReduced = false;
let perfElapsed = 0;
let perfFrames = 0;
let perfWarmup = 3.2;
let lowFpsSamples = 0;

const input = {
    left: false,
    right: false,
    boost: false,
    brake: false
};

/* -------------------------------------------------------------------------
   Small UI helpers
   ------------------------------------------------------------------------- */

const setText = (element, value) => {
    if (element && element.textContent !== String(value)) element.textContent = String(value);
};

const clearChildrenClass = (element, className) => {
    if (!element) return;
    element.classList.remove(className);
};

const closeScreen = (element) => {
    if (!element) return;
    if (element.contains(document.activeElement)) {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    }
    element.classList.remove('is-open');
    element.setAttribute('aria-hidden', 'true');
    if ('inert' in element) element.inert = true;
};

const openScreen = (element, focusTarget = null) => {
    if (!element) return;
    element.classList.add('is-open');
    element.setAttribute('aria-hidden', 'false');
    if ('inert' in element) element.inert = false;
    if (focusTarget) {
        window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 70);
    }
};

const openTouchControls = (open) => {
    if (!dom.touch) return;
    dom.touch.setAttribute('aria-hidden', open ? 'false' : 'true');
};

const setState = (next) => {
    state = next;
    dom.app.setAttribute('data-state', next);
    dom.pauseButton.disabled = next !== 'playing';
    openTouchControls(next === 'playing');
};

const releaseInput = () => {
    input.left = false;
    input.right = false;
    input.boost = false;
    input.brake = false;
    dom.touchPad.forEach((button) => {
        button.classList.remove('is-held');
        delete button.dataset.pointer;
    });
};

const showEvent = (message) => {
    if (!dom.event) return;
    dom.event.textContent = message;
    dom.event.classList.remove('is-visible');
    void dom.event.offsetWidth;
    dom.event.classList.add('is-visible');
    window.clearTimeout(eventTimer);
    eventTimer = window.setTimeout(() => dom.event.classList.remove('is-visible'), 1050);
};

const showBanner = (kicker, title, sub, duration = 2300) => {
    if (!dom.banner) return;
    setText(dom.bannerKicker, kicker);
    setText(dom.bannerTitle, title);
    setText(dom.bannerSub, sub);
    dom.banner.classList.add('is-visible');
    dom.banner.setAttribute('aria-hidden', 'false');
    window.clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => {
        dom.banner.classList.remove('is-visible');
        dom.banner.setAttribute('aria-hidden', 'true');
    }, duration);
};

const hideBanner = () => {
    window.clearTimeout(bannerTimer);
    dom.banner.classList.remove('is-visible');
    dom.banner.setAttribute('aria-hidden', 'true');
};

const pulseScore = () => {
    if (!dom.scorePanel) return;
    dom.scorePanel.classList.remove('is-pulse');
    void dom.scorePanel.offsetWidth;
    dom.scorePanel.classList.add('is-pulse');
    window.clearTimeout(scorePulseTimer);
    scorePulseTimer = window.setTimeout(() => dom.scorePanel.classList.remove('is-pulse'), 320);
};

const flashHit = () => {
    dom.app.classList.remove('is-hit');
    void dom.app.offsetWidth;
    dom.app.classList.add('is-hit');
    window.clearTimeout(hitFlashTimer);
    hitFlashTimer = window.setTimeout(() => dom.app.classList.remove('is-hit'), 180);
};

const flashClear = () => {
    dom.app.classList.remove('is-cleared');
    void dom.app.offsetWidth;
    dom.app.classList.add('is-cleared');
    window.setTimeout(() => dom.app.classList.remove('is-cleared'), 1400);
};

const notify = (message) => {
    if (window.ArcadeGame?.toast) {
        window.ArcadeGame.toast(message);
    } else {
        showEvent(message);
    }
};

/* -------------------------------------------------------------------------
   Audio and mute
   ------------------------------------------------------------------------- */

const updateMuteUi = () => {
    if (!dom.muteButton) return;
    dom.muteButton.classList.toggle('is-muted', muted);
    dom.muteButton.setAttribute('aria-pressed', String(muted));
    dom.muteButton.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    dom.muteButton.setAttribute('title', muted ? 'Unmute sound' : 'Mute sound');
};

const toggleMute = () => {
    muted = !muted;
    storage.set(MUTE_KEY, muted ? '1' : '0');
    if (audio) {
        audio.setMuted(muted);
        if (!muted) {
            audio.unlock();
            audio.click();
        }
    }
    updateMuteUi();
    if (!muted) notify('Sound on');
};

/* -------------------------------------------------------------------------
   HUD
   ------------------------------------------------------------------------- */

const updateHullPips = () => {
    if (!dom.hullPips) return;
    const pips = dom.hullPips.querySelectorAll('i');
    pips.forEach((pip, index) => pip.classList.toggle('is-empty', index >= hull));
    dom.hullPips.setAttribute('aria-label', `Hull: ${hull} of 3`);
};

const refreshHud = () => {
    const level = LEVELS[currentLevel] || LEVELS[0];
    const timeLeft = levelActive ? Math.max(0, level.duration - levelElapsed) : level.duration;
    setText(dom.hudScore, formatScore(score));
    setText(dom.hudTime, formatClock(timeLeft));
    setText(dom.hudLevel, level.number);
    setText(dom.hudSpeed, String(Math.round(speed * 3.4)).padStart(3, '0'));
    setText(dom.hudBest, formatBest(best));
    setText(dom.startBest, formatBest(best));
    updateHullPips();
    hudNeedsUpdate = false;
};

const tickHud = (dt, force = false) => {
    hudTimer += dt;
    if (force || hudNeedsUpdate || hudTimer >= HUD_INTERVAL) {
        hudTimer = 0;
        refreshHud();
    }
};

/* -------------------------------------------------------------------------
   Record
   ------------------------------------------------------------------------- */

const recordRecent = () => {
    try {
        const parsed = JSON.parse(storage.get('arcade-recent', '[]') || '[]');
        const recent = Array.isArray(parsed) ? parsed : [];
        const next = [
            { id: 'neon-rush', at: Date.now() },
            ...recent.filter((entry) => entry && entry.id !== 'neon-rush')
        ].slice(0, 6);
        storage.set('arcade-recent', JSON.stringify(next));
    } catch (error) {
        /* Recent history is optional. */
    }
};

const saveBest = () => {
    const previous = best;
    if (finalScore > best) {
        best = finalScore;
        storage.set(BEST_KEY, String(best));
    }
    setText(dom.hudBest, formatBest(best));
    setText(dom.startBest, formatBest(best));
    setText(dom.finalBest, formatBest(best));
    dom.recordTag.hidden = !(finalScore > previous);
    return finalScore > previous;
};

/* -------------------------------------------------------------------------
   Run reset and levels
   ------------------------------------------------------------------------- */

const resetRun = () => {
    score = 0;
    orbsCollected = 0;
    hull = 3;
    combo = 0;
    invulnerable = 0;
    currentLevel = 0;
    levelElapsed = 0;
    levelActive = false;
    introTimer = 0;
    speed = 9;
    playerX = 0;
    playerVX = 0;
    steerVisual = 0;
    throttleVisual = 0;
    spawnTimer = 1.2;
    ambientTimer = 0;
    nearMissCooldown = 0;
    finalScore = 0;
    runWasVictory = false;
    transitionTimer = 0;
    deathTimer = 0;
    releaseInput();
    dom.recordTag.hidden = true;
    dom.shareFallback.hidden = true;
    dom.shareText.value = '';
    dom.shareFeedback.textContent = 'Select the message above and copy it.';
    if (world) world.clearAll();
    hudNeedsUpdate = true;
    updateHullPips();
    refreshHud();
};

const beginLevel = (index, { showIntroBanner = false } = {}) => {
    currentLevel = clamp(index, 0, LEVELS.length - 1);
    const level = LEVELS[currentLevel];
    levelElapsed = 0;
    levelActive = false;
    introTimer = showIntroBanner ? 1.75 : 1.15;
    spawnTimer = 1.35;
    combo = 0;
    invulnerable = 0;
    transitionTimer = 0;
    setState('playing');
    if (world) world.clearHazards();
    refreshHud();
    if (showIntroBanner) {
        showBanner(
            `Sector ${level.number} · incoming`,
            level.name,
            level.banner,
            2300
        );
    }
};

const launchRun = () => {
    if (!world) return;
    if (audio) {
        audio.unlock();
        audio.click();
    }
    closeScreen(dom.startScreen);
    closeScreen(dom.pauseScreen);
    closeScreen(dom.endScreen);
    hideBanner();
    dom.shareFallback.hidden = true;
    dom.recordTag.hidden = true;
    resetRun();
    setState('playing');
    beginLevel(0, { showIntroBanner: true });
    recordRecent();
    startLoop();
};

const completeLevel = () => {
    const finished = currentLevel;
    const level = LEVELS[finished];
    const bonus = 500 * (finished + 1);
    score += bonus;
    levelActive = false;
    invulnerable = 0;
    combo = 0;
    releaseInput();
    if (world) {
        world.clearHazards();
        world.confetti();
    }
    flashClear();
    if (audio) audio.level();
    transitionVictory = finished >= LEVELS.length - 1;
    if (transitionVictory) {
        runWasVictory = true;
        transitionTimer = 2.7;
        transitionTargetSpeed = 20;
        showBanner(
            `All sectors clear · +${formatScore(bonus)}`,
            'Night conquered.',
            'Run complete · calculating final score',
            2600
        );
    } else {
        const next = LEVELS[finished + 1];
        transitionTimer = 2.55;
        transitionTargetSpeed = next.minSpeed;
        showBanner(
            `Sector ${level.number} clear · +${formatScore(bonus)}`,
            next.name,
            `Sector ${next.number} · ${next.banner}`,
            2500
        );
    }
    setState('transition');
    refreshHud();
};

const beginDeath = () => {
    releaseInput();
    levelActive = false;
    setState('dying');
    deathTimer = 1.35;
    if (audio) audio.gameOver();
    if (window.ArcadeGame?.vibrate && canVibrate()) window.ArcadeGame.vibrate([40, 35, 80]);
    if (world) {
        world.addShake(1.2);
        world.hitBurst(playerX, 0);
    }
    hideBanner();
    refreshHud();
};

/* -------------------------------------------------------------------------
   End screen and sharing
   ------------------------------------------------------------------------- */

const gameLink = () => {
    try {
        const url = new URL(window.location.href);
        url.hash = '';
        url.search = '';
        return url.href;
    } catch (error) {
        return window.location.href.split('#')[0].split('?')[0];
    }
};

const shareMessage = () => `I scored ${formatScore(finalScore)} in Neon Rush! Can you beat me? ${gameLink()}`;

const showEnd = (kind) => {
    finalScore = Math.round(score);
    const isRecord = saveBest();
    runWasVictory = kind === 'victory';
    hideBanner();
    releaseInput();
    setState('ended');
    const level = LEVELS[currentLevel] || LEVELS[0];
    if (runWasVictory) {
        setText(dom.endKicker, 'All sectors clear · full run');
        setText(dom.endTitle, 'Night conquered.');
        setText(dom.endSub, 'Three sectors, one hover-cycle, still standing. The city has your number now — and you have its high score.');
        setText(dom.finalLevel, '03 / 03');
        if (audio) audio.victory();
    } else {
        setText(dom.endKicker, `Sector ${level.number} · run ended`);
        setText(dom.endTitle, 'Hull failure.');
        setText(dom.endSub, isRecord
            ? 'A new personal best, even with the hull in pieces. The next line will be cleaner.'
            : 'The city keeps moving. Straighten up, find the orb line, and take another run at it.');
        setText(dom.finalLevel, `${level.number} / 03`);
    }
    setText(dom.finalScore, formatScore(finalScore));
    setText(dom.finalBest, formatBest(best));
    setText(dom.finalOrbs, String(orbsCollected));
    dom.recordTag.hidden = !isRecord;
    dom.shareFallback.hidden = true;
    dom.shareFeedback.textContent = 'Select the message above and copy it.';
    openScreen(dom.endScreen, dom.againButton);
    refreshHud();
    if (world) world.clearHazards();
    if (kind === 'victory') flashClear();
};

const fallbackCopy = (message) => {
    dom.shareText.value = message;
    dom.shareFallback.hidden = false;
    dom.shareText.focus({ preventScroll: true });
    dom.shareText.select();
    let copied = false;
    try {
        copied = document.execCommand && document.execCommand('copy');
    } catch (error) {
        copied = false;
    }
    dom.shareFeedback.textContent = copied
        ? 'Message copied. You can paste it anywhere — it is also shown above.'
        : 'Clipboard blocked. The full message is shown above and selected — copy it manually.';
    if (copied) notify('Score copied to clipboard.');
};

const shareScore = async () => {
    const message = shareMessage();
    if (audio) audio.click();
    if (shareOriginalMarkup === '') shareOriginalMarkup = dom.shareButton.innerHTML;
    try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(message);
            dom.shareFallback.hidden = true;
            dom.shareFeedback.textContent = 'Score copied to the clipboard.';
            notify('Score copied to clipboard.');
            dom.shareButton.textContent = 'Copied';
            window.setTimeout(() => {
                dom.shareButton.innerHTML = shareOriginalMarkup;
            }, 1800);
            return;
        }
    } catch (error) {
        /* Fall through to the selectable fallback. */
    }
    fallbackCopy(message);
};

/* -------------------------------------------------------------------------
   Input
   ------------------------------------------------------------------------- */

const keyMap = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'boost',
    KeyW: 'boost',
    ArrowDown: 'brake',
    KeyS: 'brake'
};

/* Some keyboards and automation layers populate `key` but not `code`. */
const keyAliases = {
    arrowleft: 'left',
    a: 'left',
    arrowright: 'right',
    d: 'right',
    arrowup: 'boost',
    w: 'boost',
    arrowdown: 'brake',
    s: 'brake'
};

const actionFor = (event) => {
    if (!event) return null;
    if (keyMap[event.code]) return keyMap[event.code];
    const key = typeof event.key === 'string' ? event.key.toLowerCase() : '';
    return keyAliases[key] || null;
};

const isPauseKey = (event) => event.code === 'KeyP' || event.code === 'Escape'
    || (typeof event.key === 'string' && ['p', 'escape'].includes(event.key.toLowerCase()));

const isMuteKey = (event) => event.code === 'KeyM'
    || (typeof event.key === 'string' && event.key.toLowerCase() === 'm');

const isTypingTarget = (target) => {
    if (!target) return false;
    const tag = target.tagName ? target.tagName.toLowerCase() : '';
    return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
};

const isInteractive = (target) => {
    if (!target || !target.closest) return false;
    return Boolean(target.closest('button, a, input, textarea, select, [role="button"]'));
};

const onKeyDown = (event) => {
    if (isTypingTarget(event.target)) return;
    const action = actionFor(event);
    if (action) {
        if (state === 'playing') {
            event.preventDefault();
            input[action] = true;
            if (audio) audio.unlock();
        }
        return;
    }
    if (isMuteKey(event)) {
        event.preventDefault();
        toggleMute();
        return;
    }
    if (isPauseKey(event)) {
        if (state === 'playing') {
            event.preventDefault();
            pauseGame();
        } else if (state === 'paused') {
            event.preventDefault();
            resumeGame();
        }
        return;
    }
    const confirm = event.code === 'Enter' || event.code === 'Space'
        || event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar';
    if (confirm && !isInteractive(event.target)) {
        if (state === 'attract') {
            event.preventDefault();
            launchRun();
        } else if (state === 'ended') {
            event.preventDefault();
            launchRun();
        } else if (state === 'paused') {
            event.preventDefault();
            resumeGame();
        }
    }
};

const onKeyUp = (event) => {
    const action = actionFor(event);
    if (action) input[action] = false;
};

const releasePointer = (button) => {
    if (!button) return;
    const action = button.dataset.touch;
    if (action) input[action] = false;
    button.classList.remove('is-held');
    delete button.dataset.pointer;
};

const bindTouch = () => {
    dom.touchPad.forEach((button) => {
        const action = button.dataset.touch;
        if (!action || !(action in input)) return;
        button.addEventListener('pointerdown', (event) => {
            if (state !== 'playing') return;
            event.preventDefault();
            button.dataset.pointer = String(event.pointerId);
            button.classList.add('is-held');
            input[action] = true;
            if (audio) audio.unlock();
            try {
                button.setPointerCapture(event.pointerId);
            } catch (error) {
                /* Pointer capture is optional. */
            }
        });
        const finish = (event) => {
            if (button.dataset.pointer !== String(event.pointerId)) return;
            releasePointer(button);
        };
        button.addEventListener('pointerup', finish);
        button.addEventListener('pointercancel', finish);
        button.addEventListener('lostpointercapture', finish);
        button.addEventListener('contextmenu', (event) => event.preventDefault());
    });
};

/* -------------------------------------------------------------------------
   Pause / resume
   ------------------------------------------------------------------------- */

const pauseGame = () => {
    if (state !== 'playing') return;
    setState('paused');
    releaseInput();
    if (audio) audio.click();
    openScreen(dom.pauseScreen, dom.resumeButton);
    if (world) world.render();
    stopLoop();
};

const resumeGame = () => {
    if (state !== 'paused') return;
    closeScreen(dom.pauseScreen);
    setState('playing');
    if (audio) audio.click();
    lastFrame = performance.now();
    startLoop();
};

/* -------------------------------------------------------------------------
   Gameplay update
   ------------------------------------------------------------------------- */

const updateSteering = (dt, active = true) => {
    const axis = active ? (input.right ? 1 : 0) - (input.left ? 1 : 0) : 0;
    const maxLateral = 8.8 + (speed / 63) * 2.6;
    const target = axis * maxLateral;
    playerVX += (target - playerVX) * expApproach(axis === 0 ? 7 : 11.5, dt);
    playerX += playerVX * dt;
    const limit = playerLimit();
    if (playerX > limit) {
        playerX = limit;
        playerVX = Math.min(0, playerVX);
    } else if (playerX < -limit) {
        playerX = -limit;
        playerVX = Math.max(0, playerVX);
    }
    steerVisual = clamp(playerVX / 9.5, -1, 1);
};

const updateSpeed = (dt) => {
    const level = LEVELS[currentLevel];
    const progress = clamp(levelElapsed / level.duration, 0, 1);
    const base = level.minSpeed + (level.maxSpeed - level.minSpeed) * progress;
    let target = base;
    if (input.boost && !input.brake) target *= 1.19;
    if (input.brake && !input.boost) target *= .68;
    if (invulnerable > 0) target *= .96;
    speed += (target - speed) * expApproach(2.25, dt);
    speed = clamp(speed, 8, 72);
};

const updateSpawns = (dt) => {
    spawnTimer -= dt;
    if (spawnTimer > 0) return;
    spawnRow();
    const range = LEVELS[currentLevel].spawn;
    spawnTimer = rand(range[0], range[1]);
};

const spawnRow = () => {
    if (!world) return;
    const level = LEVELS[currentLevel];
    const useDouble = Math.random() < level.doubleChance;
    if (useDouble) {
        const step = Math.round(rand(-1, 1));
        const gapLane = clamp(lastGapLane + step, 0, 2);
        lastGapLane = gapLane;
        for (let lane = 0; lane < 3; lane += 1) {
            if (lane !== gapLane) world.spawnBarrier(lane);
        }
        world.spawnOrbTrail(gapLane, level.orbs, 10, 5.2);
    } else {
        let lane = Math.floor(Math.random() * 3);
        if (lane === lastBarrierLane && Math.random() < .72) {
            lane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
        }
        lastBarrierLane = lane;
        world.spawnBarrier(lane);
        const open = [0, 1, 2].filter((candidate) => candidate !== lane);
        const orbLane = open[Math.floor(Math.random() * open.length)];
        world.spawnOrbTrail(orbLane, level.orbs, 9, 5.2);
    }
};

const handleOrb = (orb) => {
    if (!orb || !orb.active) return;
    const orbZ = orb.z;
    if (orbZ > -1.35 && orb.prevZ < 1.35 && Math.abs(orb.x - playerX) < 1.05) {
        world.deactivateOrb(orb);
        orbsCollected += 1;
        combo += 1;
        score += 15 + Math.min(combo, 10) * 2;
        if (audio) audio.pickup(combo);
        if (window.ArcadeGame?.vibrate && canVibrate() && !reducedMotion) window.ArcadeGame.vibrate(6);
        if (world) world.pickupBurst(orb);
        pulseScore();
        if (combo > 0 && combo % 10 === 0) showEvent(`Chain ×${combo}`);
    }
};

const checkCollisions = () => {
    if (!world) return;
    const hitThreshold = 1.54;
    for (const barrier of world.barriers) {
        if (!barrier.active) continue;
        const dx = Math.abs(barrier.x - playerX);
        const crosses = barrier.z + barrier.halfD > -PLAYER_HALF_DEPTH
            && barrier.prevZ - barrier.halfD < PLAYER_HALF_DEPTH;
        if (crosses && dx < hitThreshold && invulnerable <= 0) {
            barrier.active = false;
            barrier.group.visible = false;
            hull -= 1;
            combo = 0;
            invulnerable = 1.65;
            speed *= .58;
            if (audio) audio.hit();
            if (world) world.hitBurst(barrier.x, 1.1);
            if (window.ArcadeGame?.vibrate && canVibrate()) window.ArcadeGame.vibrate([35, 30, 60]);
            flashHit();
            pulseScore();
            updateHullPips();
            hudNeedsUpdate = true;
            if (hull <= 0) {
                beginDeath();
            } else {
                showEvent(`Hull hit · ${hull} left`);
            }
            return;
        }
        if (!barrier.passed && barrier.prevZ <= 1.5 && barrier.z > 1.5) {
            barrier.passed = true;
            if (dx >= hitThreshold - .04 && dx < hitThreshold + .9 && nearMissCooldown <= 0) {
                nearMissCooldown = .55;
                score += 15;
                if (audio) audio.nearMiss();
                if (world) world.pickupBurst({ x: playerX + (barrier.x - playerX) * .7, z: 0 });
                showEvent('Near miss +15');
                pulseScore();
            }
        }
    }
    for (const orb of world.orbs) {
        if (orb.active) handleOrb(orb);
    }
};

const updatePlaying = (dt) => {
    if (invulnerable > 0) invulnerable = Math.max(0, invulnerable - dt);
    if (nearMissCooldown > 0) nearMissCooldown = Math.max(0, nearMissCooldown - dt);
    updateSteering(dt, true);
    updateSpeed(dt);
    throttleVisual = input.boost && !input.brake ? 1 : input.brake && !input.boost ? -1 : 0;

    if (introTimer > 0) {
        introTimer -= dt;
        if (introTimer <= 0) {
            levelActive = true;
            spawnTimer = Math.min(spawnTimer, 1.1);
        }
    }

    if (levelActive) {
        levelElapsed += dt;
        score += speed * dt * .5;
        updateSpawns(dt);
        if (levelElapsed >= LEVELS[currentLevel].duration) {
            levelElapsed = LEVELS[currentLevel].duration;
            world.advance(dt, {
                state: 'playing',
                speed,
                playerX,
                steer: steerVisual,
                throttle: throttleVisual,
                invulnerable: invulnerable > 0
            });
            completeLevel();
            return;
        }
    }

    world.advance(dt, {
        state: 'playing',
        speed,
        playerX,
        steer: steerVisual,
        throttle: throttleVisual,
        invulnerable: invulnerable > 0
    });

    if (levelActive) checkCollisions();
    tickHud(dt);
};

const updateAttract = (dt) => {
    speed += (16 - speed) * expApproach(1.4, dt);
    /* Park the preview bike toward the right so the start card does not hide it. */
    const attractX = 3.45 + Math.sin(world.getTime() * .26) * .4;
    playerX += (attractX - playerX) * expApproach(1.8, dt);
    steerVisual += (0 - steerVisual) * expApproach(3, dt);
    ambientTimer -= dt;
    if (ambientTimer <= 0) {
        ambientTimer = rand(1.7, 2.6);
        if (world) {
            const lane = Math.random() < .5 ? 0 : 2;
            world.spawnOrbTrail(lane, 4, 12, 6);
        }
    }
    if (world) {
        world.advance(dt, {
            state: 'attract',
            speed,
            playerX,
            steer: steerVisual,
            throttle: 0,
            invulnerable: false
        });
    }
};

const updateTransition = (dt) => {
    transitionTimer -= dt;
    playerVX += (0 - playerVX) * expApproach(4, dt);
    playerX += playerVX * dt;
    playerX = clampPlayerX(playerX);
    steerVisual = clamp(playerVX / 9.5, -1, 1);
    speed += (transitionTargetSpeed - speed) * expApproach(1.5, dt);
    if (world) {
        world.advance(dt, {
            state: 'transition',
            speed,
            playerX,
            steer: steerVisual,
            throttle: 0,
            invulnerable: false
        });
    }
    tickHud(dt);
    if (transitionTimer <= 0) {
        if (transitionVictory) {
            showEnd('victory');
        } else {
            beginLevel(currentLevel + 1);
        }
    }
};

const updateDying = (dt) => {
    deathTimer -= dt;
    playerVX += (0 - playerVX) * expApproach(4.5, dt);
    playerX += playerVX * dt;
    playerX = clampPlayerX(playerX);
    steerVisual = clamp(playerVX / 9.5, -1, 1);
    speed += (17 - speed) * expApproach(1.8, dt);
    invulnerable = Math.max(0, invulnerable - dt);
    if (world) {
        world.advance(dt, {
            state: 'dying',
            speed,
            playerX,
            steer: steerVisual,
            throttle: 0,
            invulnerable: invulnerable > 0
        });
    }
    if (deathTimer <= 0) showEnd('defeat');
};

const updateEnded = (dt) => {
    speed += (11 - speed) * expApproach(1.1, dt);
    playerVX += (0 - playerVX) * expApproach(2.5, dt);
    playerX += playerVX * dt;
    playerX = clampPlayerX(playerX);
    steerVisual = clamp(playerVX / 9.5, -1, 1);
    if (world) {
        world.advance(dt, {
            state: 'ended',
            speed,
            playerX,
            steer: steerVisual,
            throttle: 0,
            invulnerable: false
        });
    }
};

/* -------------------------------------------------------------------------
   Main loop
   ------------------------------------------------------------------------- */

const startLoop = () => {
    if (loopRunning) return;
    loopRunning = true;
    lastFrame = performance.now();
    frameRequest = window.requestAnimationFrame(loop);
};

const stopLoop = () => {
    loopRunning = false;
    window.cancelAnimationFrame(frameRequest);
};

const monitorQuality = (dt) => {
    if (qualityReduced) return;
    if (perfWarmup > 0) {
        perfWarmup -= dt;
        return;
    }
    perfElapsed += dt;
    perfFrames += 1;
    if (perfElapsed < 3) return;
    const fps = perfFrames / perfElapsed;
    perfElapsed = 0;
    perfFrames = 0;
    /* Two slow windows in a row: drop resolution rather than frame rate. */
    if (fps < 45) {
        lowFpsSamples += 1;
        if (lowFpsSamples >= 2) {
            qualityReduced = true;
            if (world) world.setPixelRatio(1);
        }
    } else {
        lowFpsSamples = 0;
    }
};

const loop = (now) => {
    if (!loopRunning) return;
    frameRequest = window.requestAnimationFrame(loop);
    const rawDelta = (now - lastFrame) / 1000;
    lastFrame = now;
    if (!Number.isFinite(rawDelta) || rawDelta <= 0) return;
    const dt = Math.min(.05, rawDelta);
    if (state === 'playing') updatePlaying(dt);
    else if (state === 'attract') updateAttract(dt);
    else if (state === 'transition') updateTransition(dt);
    else if (state === 'dying') updateDying(dt);
    else if (state === 'ended') updateEnded(dt);
    if (world) world.render();
    if (state !== 'paused' && state !== 'boot') monitorQuality(dt);
};

/* -------------------------------------------------------------------------
   Boot
   ------------------------------------------------------------------------- */

const showBootError = (error) => {
    console.error('Neon Rush could not start.', error);
    setState('error');
    if (dom.bootStatus) dom.bootStatus.textContent = '3D could not start in this browser';
    if (dom.bootBack) dom.bootBack.hidden = false;
    if (dom.startScreen) closeScreen(dom.startScreen);
};

const init = () => {
    updateMuteUi();
    refreshHud();
    dom.shareFallback.hidden = true;
    dom.canvas.tabIndex = -1;
    closeScreen(dom.pauseScreen);
    closeScreen(dom.endScreen);

    try {
        audio = createAudio();
        audio.setMuted(muted);
        const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
        world = createWorld(dom.canvas, { reducedMotion, mobile });
        world.resize();
        world.advance(.016, {
            state: 'attract',
            speed: 16,
            playerX: 0,
            steer: 0,
            throttle: 0,
            invulnerable: false
        });
        world.render();
        setState('attract');
        window.setTimeout(() => {
            dom.boot.classList.add('is-hidden');
            window.setTimeout(() => {
                if (state === 'attract') dom.startButton.focus({ preventScroll: true });
            }, 220);
        }, 260);
        startLoop();
    } catch (error) {
        showBootError(error);
    }
};

/* -------------------------------------------------------------------------
   Wiring
   ------------------------------------------------------------------------- */

const bindEvents = () => {
    dom.startButton.addEventListener('click', launchRun);
    dom.againButton.addEventListener('click', launchRun);
    dom.resumeButton.addEventListener('click', resumeGame);
    dom.restartButton.addEventListener('click', launchRun);
    dom.shareButton.addEventListener('click', shareScore);
    dom.pauseButton.addEventListener('click', pauseGame);
    dom.muteButton.addEventListener('click', toggleMute);
    bindTouch();

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', () => {
        releaseInput();
    });
    window.addEventListener('resize', () => {
        if (!world) return;
        world.resize();
        if (state === 'paused' || state === 'boot') world.render();
    });
    window.addEventListener('orientationchange', () => {
        window.setTimeout(() => {
            if (!world) return;
            world.resize();
            if (state === 'paused') world.render();
        }, 220);
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            releaseInput();
            if (state === 'playing') pauseGame();
        }
    });
    dom.canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        if (state === 'playing') pauseGame();
        notify('Graphics context lost. Reload to rebuild the city.');
    });
    window.addEventListener('pagehide', (event) => {
        stopLoop();
        if (!event.persisted && world) {
            world.dispose();
            world = null;
        }
    });
    window.addEventListener('pageshow', (event) => {
        if (!event.persisted || !world) return;
        lastFrame = performance.now();
        if (state === 'paused') {
            world.render();
        } else {
            startLoop();
        }
    });

    if (testMode) {
        window.__NEON_RUSH_TEST__ = {
            snapshot: () => ({
                state,
                score: Math.round(score),
                best,
                level: currentLevel,
                levelElapsed,
                levelActive,
                hull,
                speed,
                playerX,
                orbsCollected,
                finalScore,
                recordVisible: !dom.recordTag.hidden
            }),
            start: launchRun,
            pause: pauseGame,
            resume: resumeGame,
            finishLevel: () => {
                if (state === 'playing') completeLevel();
            },
            endRun: (victory = false) => {
                score = Math.max(score, 1234);
                runWasVictory = Boolean(victory);
                currentLevel = victory ? 2 : Math.max(currentLevel, 1);
                showEnd(victory ? 'victory' : 'defeat');
            },
            setHull: (value) => {
                hull = clamp(Number(value) || 0, 0, 3);
                updateHullPips();
                refreshHud();
            },
            addScore: (value) => {
                score += Number(value) || 0;
                refreshHud();
            },
            world: () => (world ? {
                pixelRatio: world.renderer.getPixelRatio(),
                barriers: world.barriers.filter((entry) => entry.active).map((entry) => ({
                    x: Number(entry.x.toFixed(2)),
                    z: Number(entry.z.toFixed(2)),
                    passed: entry.passed
                })),
                orbs: world.orbs.filter((entry) => entry.active).length,
                calls: world.renderer.info.render.calls,
                triangles: world.renderer.info.render.triangles
            } : null),
            input: (action, down = true) => {
                if (!(action in input)) return false;
                input[action] = Boolean(down);
                return true;
            },
            inputs: () => ({ ...input }),
            share: shareScore
        };
    }
};

bindEvents();
init();

/* Keep LANES referenced for future spawn variants and debugging. */
void LANES;
