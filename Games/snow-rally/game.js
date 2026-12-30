/* ==========================================================================
   SNOW RALLY — game orchestration
   Boot, state machine, mode rules, checkpoint gates, chase camera, input,
   HUD, settings, results, audio cues and adaptive quality. Fixed-step
   physics (120 Hz) with an accumulator; no per-frame allocations in the
   driving loop.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';
import { createTrack, SURFACE_NAMES, wrapDelta } from './track.js';
import { createVehicle, SURFACES } from './physics.js';
import { createCar } from './car.js';
import { createAudio } from './audio.js';
import { createWorld, WEATHER_PRESETS, SURFACE_IDS } from './world.js';

/* --------------------------------------------------------------------------
   Constants
   -------------------------------------------------------------------------- */
const SETTINGS_KEY = 'arcade-snow-settings-v1';
const MUTE_KEY = 'arcade-muted-snow-rally';
const GLOBAL_MUTE_KEY = 'arcade-muted';
const BEST_TIME_KEY = 'arcade-best-time-snow-rally';
const BEST_RALLY_KEY = 'arcade-best-rally-snow-rally';
const SHARE_URL = 'https://arcade-game-hub-coral.vercel.app/Games/snow-rally/game.html';
const FIXED = 1 / 120;
const GATE_CLEAN = 3.1;
const RALLY_START = 30;
const RALLY_BONUS = 14;
const RALLY_CAP = 45;
const RALLY_PENALTY = 10;
const TIER_NAMES = ['low', 'medium', 'high'];
const TIER_LABELS = { low: 'Low', medium: 'Medium', high: 'High' };
const PARTICLE_INDEX = { low: 0, medium: 1, high: 2 };
const CAMERA_MODES = ['chase', 'far', 'bonnet'];
const CAMERA_LABELS = { chase: 'Chase', far: 'Wide', bonnet: 'Bonnet' };
const SURFACE_ROUGH = [0.14, 0.46, 0.86, 0.34, 0.72, 1.0];

const MODES = {
    trial: {
        id: 'trial', name: 'Time Trial', kicker: 'Time trial complete',
        countdown: true, clock: false, penalty: 3,
        tip: 'One timed lap · missed gate +3s',
        startLabel: 'Time Trial'
    },
    rally: {
        id: 'rally', name: 'Checkpoint Rally', kicker: 'Checkpoint rally',
        countdown: true, clock: true, penalty: RALLY_PENALTY,
        tip: 'Bank +14s per clean gate · missed gate +10s',
        startLabel: 'Checkpoint Rally (clean)'
    },
    free: {
        id: 'free', name: 'Free Drive', kicker: 'Free drive ended',
        countdown: false, clock: false, penalty: 0,
        tip: 'No clock · explore at your own pace',
        startLabel: 'Free Drive'
    }
};

const DEFAULT_SETTINGS = {
    quality: 'auto',
    particles: 'high',
    camera: 'chase',
    shadows: true,
    motionBlur: true,
    sensitivity: 100,
    volume: 80,
    vibrate: true,
    fps: false,
    weather: 'light',
    tod: 'day',
    mode: 'trial'
};

const KEYMAP = {
    KeyW: 'throttle', ArrowUp: 'throttle',
    KeyS: 'brake', ArrowDown: 'brake',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    Space: 'handbrake'
};
const TOUCHMAP = { left: 'left', right: 'right', throttle: 'throttle', brake: 'brake', handbrake: 'handbrake' };

/* --------------------------------------------------------------------------
   Small helpers
   -------------------------------------------------------------------------- */
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const damp = (dt, rate) => 1 - Math.exp(-dt * rate);
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const pad2 = (n) => (n < 10 ? `0${n}` : `${n}`);

/* 00:00.00 — HUD timer */
function fmtTimer(seconds) {
    const t = Math.max(0, Number(seconds) || 0);
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    return `${pad2(m)}:${s.toFixed(2).padStart(5, '0')}`;
}

/* 1:34.68 — lap / best times */
function fmtLap(seconds) {
    if (seconds === null || seconds === undefined) return '—';
    const n = Number(seconds);
    if (!Number.isFinite(n) || n <= 0) return '—';
    const m = Math.floor(n / 60);
    const s = n - m * 60;
    return m > 0 ? `${m}:${s.toFixed(2).padStart(5, '0')}` : `${s.toFixed(2)}s`;
}

/* mm:ss — rally clock */
function fmtClock(seconds) {
    const whole = Math.max(0, Math.ceil(Number(seconds) || 0));
    return `${pad2(Math.floor(whole / 60))}:${pad2(whole % 60)}`;
}

const nextPaint = () => new Promise((resolve) => {
    window.requestAnimationFrame(() => window.setTimeout(resolve, 0));
});

const storeGet = (key) => {
    try {
        if (window.ArcadeGame && window.ArcadeGame.storage) return window.ArcadeGame.storage.get(key);
        return window.localStorage.getItem(key);
    } catch (error) {
        return null;
    }
};
const storeSet = (key, value) => {
    try {
        if (window.ArcadeGame && window.ArcadeGame.storage) return window.ArcadeGame.storage.set(key, value);
        window.localStorage.setItem(key, value);
        return true;
    } catch (error) {
        return false;
    }
};
const readBest = (key) => {
    if (window.ArcadeGame && typeof window.ArcadeGame.readBest === 'function') {
        return window.ArcadeGame.readBest(key, 'min');
    }
    const raw = storeGet(key);
    const n = raw === null || raw === '' ? NaN : Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
};
const writeBest = (key, value) => {
    if (window.ArcadeGame && typeof window.ArcadeGame.writeBest === 'function') {
        return window.ArcadeGame.writeBest(key, value, 'min');
    }
    const prev = readBest(key);
    const isRecord = prev === null || value < prev;
    if (isRecord) storeSet(key, String(value));
    return { best: isRecord ? value : prev, isRecord };
};
const toast = (message) => {
    if (window.ArcadeGame && typeof window.ArcadeGame.toast === 'function') {
        window.ArcadeGame.toast(message);
    }
};

/* Local play counter shared with the portal's "popular on this device" list.
   Accepts only known cabinet ids, whole positive numbers clamped to 999,999. */
const PLAY_STATS_KEY = 'arcade-play-stats';
const MAX_PLAYS = 999999;
const KNOWN_IDS = ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift', 'snow-rally'];
function recordPlay() {
    try {
        const raw = storeGet(PLAY_STATS_KEY);
        let parsed = {};
        try { parsed = JSON.parse(raw || '{}'); } catch (error) { parsed = {}; }
        const plays = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        const clean = {};
        KNOWN_IDS.forEach((id) => {
            if (!Object.prototype.hasOwnProperty.call(plays, id)) return;
            const value = Math.floor(Number(plays[id]));
            if (Number.isFinite(value) && value > 0) clean[id] = Math.min(MAX_PLAYS, value);
        });
        clean['snow-rally'] = Math.min(MAX_PLAYS, (clean['snow-rally'] || 0) + 1);
        storeSet(PLAY_STATS_KEY, JSON.stringify(clean));
    } catch (error) {
        /* Play counts are optional. */
    }
}

/* --------------------------------------------------------------------------
   DOM references
   -------------------------------------------------------------------------- */
const dom = {};
const pips = [];

/* --------------------------------------------------------------------------
   Runtime state
   -------------------------------------------------------------------------- */
let track = null;
let vehicle = null;
let world = null;
let car = null;
let audio = null;
let camera = null;
let raf = 0;

let state = 'boot';
let pausedFrom = 'driving';
let settingsOpen = false;
let settingsReturn = 'menu';
let settingsOpener = null;
let muted = false;
let audioUnlocked = false;
let booted = false;

let settings = { ...DEFAULT_SETTINGS };
let autoTier = 2;
let adaptiveTier = 2;
let tier = 2;
let particlesTier = 2;
let viewW = 1;
let viewH = 1;

let lastTime = 0;
let elapsed = 0;
let acc = 0;
let impactCooldown = 0;
let shake = 0;
let orbitAngle = 0;
let cinematics = true;

let camYaw = 0;
let camX = 0;
let camY = 0;
let camZ = 0;
let lookX = 0;
let lookY = 0;
let lookZ = 0;
let camFov = 58;
let speedBlur = 0;

let eventTimer = 0;
let countdownHideTimer = 0;
let shareText = '';

let fpsFrames = 0;
let fpsAccum = 0;
let perfTimer = 0;
let perfFrames = 0;
let perfBad = 0;
let perfGrace = 5;

let mode = 'trial';
let debugMode = false;
let debugAuto = false;
let timeScale = 1;

const bests = { trial: null, rally: null };

const race = {
    mode: 'trial',
    time: 0,
    clock: RALLY_START,
    penalty: 0,
    missed: 0,
    clean: 0,
    gates: new Uint8Array(8),
    nextGate: 0,
    topSpeed: 0,
    lapBase: 0,
    lap: 1,
    freeLaps: 0,
    freeClean: 0,
    dnf: false,
    record: false,
    finalTime: 0,
    best: null,
    countdown: 0,
    countTone: 4,
    goTimer: 0,
    clockWarn: 0,
    impacts: 0
};

const keys = { throttle: false, brake: false, left: false, right: false, handbrake: false };
const touch = { throttle: false, brake: false, left: false, right: false, handbrake: false };
const input = { throttle: 0, brake: 0, steer: 0, handbrake: false };
const driveInput = { throttle: 0, brake: 0, steer: 0, handbrake: false };
const carState = {
    steer: 0, speed: 0, u: 0, handbrake: false, drift: 0, longAccel: 0, latAccel: 0,
    braking: false, surfaceRough: 0.4, snow: 0, shadowOpacity: 0.85
};
const audioState = { active: false, throttle: 0, rpm: 0.2, speed: 0, hiss: 0, slip: 0, weather: 0 };
const worldOpts = {
    focus: { x: 0, y: 0, z: 0 },
    headlights: { x: 0, y: 0, z: 0, yaw: 0 }
};
const renderOpts = { speedBlur: 0 };

const hudCache = {
    timer: '', timerLabel: '', best: '', clock: '', clockLow: null,
    speed: -1, gear: '', surface: -1, gripPct: -1, weather: '', mode: '',
    gatesText: '', pipsKey: ''
};

/* Settings persistence ------------------------------------------------ */
function sanitizeSettings(src) {
    const out = { ...DEFAULT_SETTINGS };
    if (!src || typeof src !== 'object') return out;
    if (['auto', 'low', 'medium', 'high'].indexOf(src.quality) !== -1) out.quality = src.quality;
    if (['low', 'medium', 'high'].indexOf(src.particles) !== -1) out.particles = src.particles;
    if (CAMERA_MODES.indexOf(src.camera) !== -1) out.camera = src.camera;
    if (['clear', 'light', 'heavy'].indexOf(src.weather) !== -1) out.weather = src.weather;
    if (src.tod === 'day' || src.tod === 'dusk') out.tod = src.tod;
    if (MODES[src.mode]) out.mode = src.mode;
    if (typeof src.shadows === 'boolean') out.shadows = src.shadows;
    if (typeof src.motionBlur === 'boolean') out.motionBlur = src.motionBlur;
    if (typeof src.vibrate === 'boolean') out.vibrate = src.vibrate;
    if (typeof src.fps === 'boolean') out.fps = src.fps;
    const sens = Number(src.sensitivity);
    if (Number.isFinite(sens)) out.sensitivity = clamp(Math.round(sens / 5) * 5, 40, 200);
    const vol = Number(src.volume);
    if (Number.isFinite(vol)) out.volume = clamp(Math.round(vol / 5) * 5, 0, 100);
    return out;
}

function loadSettings() {
    const raw = storeGet(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    try {
        return sanitizeSettings(JSON.parse(raw));
    } catch (error) {
        return { ...DEFAULT_SETTINGS };
    }
}

function saveSettings() {
    storeSet(SETTINGS_KEY, JSON.stringify(settings));
}

function loadMuted() {
    const own = storeGet(MUTE_KEY);
    if (own === '1') return true;
    if (own === '0') return false;
    return storeGet(GLOBAL_MUTE_KEY) === '1';
}

function vibrate(pattern) {
    if (!settings.vibrate) return;
    if (window.ArcadeGame && typeof window.ArcadeGame.vibrate === 'function') {
        window.ArcadeGame.vibrate(pattern);
    }
}

/* --------------------------------------------------------------------------
   Quality resolution + sizing
   -------------------------------------------------------------------------- */
function autoSuggestTier(renderer) {
    let gpu = '';
    try {
        const gl = renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || '');
    } catch (error) {
        gpu = '';
    }
    if (/swiftshader|llvmpipe|software|basic render|softpipe/i.test(gpu)) return 0;
    const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const cores = Number(navigator.hardwareConcurrency) || 4;
    const mem = Number(navigator.deviceMemory) || 4;
    if (coarse) {
        if (cores >= 8 && mem >= 6) return 2;
        if (cores <= 4 || mem <= 3) return 0;
        return 1;
    }
    if (cores <= 2 || mem <= 2) return 0;
    if (cores <= 4) return 1;
    return 2;
}

function resolveTier() {
    if (settings.quality === 'auto') return Math.min(autoTier, adaptiveTier);
    const idx = TIER_NAMES.indexOf(settings.quality);
    return idx === -1 ? 1 : idx;
}

function applySize() {
    if (!world || !camera) return;
    const w = Math.max(1, Math.round(dom.app.clientWidth || window.innerWidth));
    const h = Math.max(1, Math.round(dom.app.clientHeight || window.innerHeight));
    const dpr = window.devicePixelRatio || 1;
    const cap = tier === 2 ? 2 : tier === 1 ? 1.5 : 1;
    const pr = clamp(dpr, 0.75, cap);
    viewW = w;
    viewH = h;
    world.setSize(w, h, pr);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
}

function renderPaused() {
    if (!world || !camera || state !== 'paused') return;
    renderOpts.speedBlur = 0;
    world.render(camera, renderOpts);
}

function applyQuality(announce) {
    const next = clamp(resolveTier(), 0, 2);
    const changed = next !== tier;
    tier = next;
    if (!world) return;
    world.setQuality(tier);
    world.setShadows(settings.shadows);
    particlesTier = PARTICLE_INDEX[settings.particles] === undefined ? 2 : PARTICLE_INDEX[settings.particles];
    world.particles.setQuality(particlesTier);
    world.setMotionBlur(settings.motionBlur);
    applySize();
    renderPaused();
    updateQualityHint();
    if (announce && changed) {
        toast(`Graphics: ${TIER_LABELS[TIER_NAMES[tier]]}${settings.quality === 'auto' ? ' (auto)' : ''}`);
    }
}

function updateQualityHint() {
    if (!dom.qualityHint) return;
    const picked = TIER_LABELS[TIER_NAMES[clamp(tier, 0, 2)]];
    if (settings.quality === 'auto') {
        const cut = adaptiveTier < autoTier ? ' Stepped down to keep the rally smooth.' : '';
        dom.qualityHint.textContent = `Auto: ${picked} chosen for this device.${cut}`;
    } else {
        dom.qualityHint.textContent = `${TIER_LABELS[settings.quality]} locked manually. Auto would pick ${TIER_LABELS[TIER_NAMES[autoTier]]} on this device.`;
    }
}

function eveningBase() {
    return settings.tod === 'dusk' ? 0.86 : 0.22;
}

/* --------------------------------------------------------------------------
   Screens, dialogs and state
   -------------------------------------------------------------------------- */
function setScreenOpen(el, open, focusFirst) {
    if (!el) return;
    if (open) {
        el.classList.add('is-open');
        el.removeAttribute('inert');
        el.setAttribute('aria-hidden', 'false');
        if (focusFirst) {
            const target = el.querySelector('[data-autofocus]') || el.querySelector('.sr-button--primary:not([hidden])') || el.querySelector('button:not(:disabled)');
            if (target) target.focus({ preventScroll: true });
        }
    } else {
        if (el.contains(document.activeElement) && document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }
        el.classList.remove('is-open');
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
    }
}

function closeScreens() {
    settingsOpen = false;
    [dom.startScreen, dom.pauseScreen, dom.settingsScreen, dom.endScreen].forEach((el) => setScreenOpen(el, false, false));
    clearCountdown();
}

function updatePauseButton() {
    if (!dom.pauseBtn) return;
    const canPause = state === 'driving' || state === 'countdown';
    dom.pauseBtn.disabled = !canPause;
    dom.pauseBtn.setAttribute('aria-label', state === 'paused' ? 'Pause menu is open' : 'Pause game');
}

function setState(next) {
    state = next;
    dom.app.dataset.state = next;
    /* Touch pads are only shown by CSS while driving/counting down on coarse
       pointers. Mirror that in the accessibility tree (hidden via CSS elsewhere
       anyway, so desktop keyboard users never reach them). */
    if (dom.touchControls) {
        dom.touchControls.setAttribute('aria-hidden', next === 'driving' || next === 'countdown' ? 'false' : 'true');
    }
    updatePauseButton();
}

function blurFocus() {
    const el = document.activeElement;
    if (el && el !== document.body && typeof el.blur === 'function' && !(el.tagName === 'TEXTAREA')) el.blur();
}

/* --------------------------------------------------------------------------
   Race setup + gate lights
   -------------------------------------------------------------------------- */
function resetGateLights() {
    if (!world) return;
    world.props.setGateState(0, 'idle');
    for (let i = 0; i < 8; i += 1) world.props.setGateState(i + 1, i === 0 ? 'next' : 'idle');
}

function resetRace(modeId) {
    race.mode = modeId;
    race.time = 0;
    race.clock = RALLY_START;
    race.penalty = 0;
    race.missed = 0;
    race.clean = 0;
    race.gates.fill(0);
    race.nextGate = 0;
    race.topSpeed = 0;
    race.lapBase = 0;
    race.lap = 1;
    race.freeLaps = 0;
    race.freeClean = 0;
    race.dnf = false;
    race.record = false;
    race.finalTime = 0;
    race.best = modeId === 'trial' ? bests.trial : modeId === 'rally' ? bests.rally : null;
    race.countdown = 0;
    race.countTone = 4;
    race.goTimer = 0;
    race.clockWarn = 0;
    race.impacts = 0;
    resetGateLights();
    syncPips();
}

function refreshBests() {
    bests.trial = readBest(BEST_TIME_KEY);
    bests.rally = readBest(BEST_RALLY_KEY);
}

/* --------------------------------------------------------------------------
   Start / pause / resume / end / menu
   -------------------------------------------------------------------------- */
function clearCountdown() {
    window.clearTimeout(countdownHideTimer);
    if (dom.countdown) {
        dom.countdown.classList.remove('is-visible');
        dom.countdown.removeAttribute('data-phase');
    }
}

function showCountdown(value, label, sub, isGo) {
    window.clearTimeout(countdownHideTimer);
    if (!dom.countdownLabel) return;
    dom.countdownLabel.textContent = label;
    dom.countdownValue.textContent = value;
    dom.countdownSub.textContent = sub;
    if (isGo) dom.countdown.setAttribute('data-phase', 'go');
    else dom.countdown.removeAttribute('data-phase');
    /* Restart the pop animation without inline styles. */
    dom.countdown.classList.remove('is-visible');
    void dom.countdown.offsetWidth;
    dom.countdown.classList.add('is-visible');
}

function startRun(modeId) {
    if (!booted || !world) return;
    const id = MODES[modeId] ? modeId : 'trial';
    mode = id;
    settings.mode = id;
    saveSettings();
    ensureAudio();
    recordPlay();
    closeScreens();
    clearEvent();
    refreshBests();
    resetRace(id);
    vehicle.reset();
    acc = 0;
    impactCooldown = 0;
    shake = 0;
    orbitAngle = 0;
    world.setWeather(settings.weather);
    world.setEvening(eveningBase());
    resetCamera(true);
    syncCarStatic();
    syncMenuUi();
    blurFocus();
    if (MODES[id].countdown) {
        race.countdown = 3.0;
        race.countTone = 4;
        race.goTimer = 0;
        setState('countdown');
        showCountdown('3', MODES[id].name, MODES[id].tip, false);
        audio.start();
        audio.countdown(3);
        vibrate(12);
    } else {
        setState('driving');
        showEvent('Free drive — no clock. Explore the mountain at your own pace.', 'good', 2600);
        audio.start();
        vibrate(18);
    }
    syncHud(true);
}

function pauseGame() {
    if (state !== 'driving' && state !== 'countdown') return;
    pausedFrom = state;
    if (settingsOpen) {
        settingsOpen = false;
        setScreenOpen(dom.settingsScreen, false, false);
    }
    clearInput();
    setState('paused');
    if (audio) audio.suspend();
    updatePauseInfo();
    setScreenOpen(dom.pauseScreen, true, true);
}

function resumeGame() {
    if (state !== 'paused') return;
    if (settingsOpen) {
        settingsOpen = false;
        setScreenOpen(dom.settingsScreen, false, false);
    }
    setScreenOpen(dom.pauseScreen, false, false);
    setState(pausedFrom || 'driving');
    pausedFrom = null;
    if (audio) audio.resume();
    acc = 0;
    impactCooldown = 0;
    perfTimer = 0;
    perfFrames = 0;
    blurFocus();
}

function updatePauseInfo() {
    if (!dom.pauseMode) return;
    dom.pauseMode.textContent = MODES[race.mode].name;
    dom.pauseTime.textContent = fmtTimer(race.mode === 'free' ? race.time : race.time + race.penalty);
    dom.pauseGates.textContent = `${race.nextGate} / 8`;
    dom.pauseSurface.textContent = SURFACE_NAMES[vehicle.surface] || 'Snow';
    dom.pauseBest.textContent = race.mode === 'free' ? 'Untimed' : fmtLap(race.mode === 'trial' ? bests.trial : bests.rally);
    dom.endDriveBtn.hidden = race.mode !== 'free';
}

function finishRace(dnf) {
    if (state === 'finished') return;
    race.dnf = Boolean(dnf);
    const m = MODES[race.mode];
    let record = false;
    let best = race.mode === 'trial' ? bests.trial : race.mode === 'rally' ? bests.rally : null;
    race.finalTime = 0;
    if (!race.dnf) {
        if (race.mode === 'free') {
            race.finalTime = race.time;
        } else {
            race.finalTime = race.time + race.penalty;
            const rounded = Math.round(race.finalTime * 100) / 100;
            if (race.mode === 'trial') {
                const res = writeBest(BEST_TIME_KEY, rounded);
                record = Boolean(res.isRecord);
                best = res.best;
                bests.trial = res.best;
            } else if (race.mode === 'rally' && race.missed === 0) {
                const res = writeBest(BEST_RALLY_KEY, rounded);
                record = Boolean(res.isRecord);
                best = res.best;
                bests.rally = res.best;
            }
        }
    }
    race.record = record;
    race.best = best;
    clearCountdown();
    clearEvent();
    world.props.setGateState(0, race.dnf ? 'missed' : 'passed');
    syncPips();
    orbitAngle = 0;
    setState('finished');
    showResults();
    if (race.dnf) audio.fail();
    else audio.finish(record);
    if (record) vibrate([26, 36, 26, 36, 70]);
    else vibrate(22);
}

function setStat(labelEl, valueEl, label, value) {
    labelEl.textContent = label;
    valueEl.textContent = value;
}

function showResults() {
    const m = MODES[race.mode];
    const ok = !race.dnf;
    let kicker = m.kicker;
    let title = 'Stage cleared.';
    let sub = '';
    let scoreLabel = 'Final time';
    let scoreValue = '—';
    let labelA = 'Personal best';
    let valueA = '—';
    let labelB = 'Clean gates';
    let valueB = `${race.clean} / 8`;
    let labelD = 'Penalties';
    let valueD = 'None';
    const top = `${Math.round(race.topSpeed)} km/h`;

    if (race.mode === 'trial') {
        if (race.dnf) {
            kicker = 'Time trial ended';
            title = 'Run ended.';
            sub = 'Line up the start gantry and try again.';
            scoreValue = 'DNF';
            valueD = `${race.missed} missed gate${race.missed === 1 ? '' : 's'}`;
        } else {
            sub = race.record
                ? (race.missed === 0 ? 'Clean sweep — a new personal best through the snow.' : 'New personal best, even with a penalty to trim.')
                : `Personal best stays at ${fmtLap(race.best)}. Find a cleaner line.`;
            title = race.record ? 'New mountain record.' : (race.missed > 0 ? 'Stage cleared — messy lines.' : 'Stage cleared.');
            scoreValue = fmtTimer(race.finalTime);
            valueA = fmtLap(race.best);
            valueD = race.missed > 0 ? `+${race.missed * 3}s (${race.missed} missed)` : 'None';
        }
    } else if (race.mode === 'rally') {
        labelA = 'Clean best';
        valueA = fmtLap(bests.rally);
        if (race.dnf) {
            kicker = 'Checkpoint rally · clock expired';
            title = 'Out of time.';
            sub = 'The rally clock hit zero. Thread clean gates to bank +14s each.';
            scoreLabel = 'Result';
            scoreValue = 'DNF';
            valueD = race.missed > 0 ? `+${race.missed * RALLY_PENALTY}s (${race.missed} missed)` : 'None';
            labelB = 'Clean gates';
            valueB = `${race.clean} / 8`;
        } else if (race.missed === 0) {
            kicker = 'Checkpoint rally complete';
            title = race.record ? 'Clean sweep — new record.' : 'Clean sweep.';
            sub = race.record
                ? 'Every gate threaded before the clock ran out.'
                : `Personal best clean run stays at ${fmtLap(race.best)}.`;
            scoreValue = fmtTimer(race.finalTime);
            valueA = fmtLap(race.best);
            valueD = 'None';
        } else {
            kicker = 'Checkpoint rally complete';
            title = 'Stage cleared — dirty run.';
            sub = `A clean run needs all eight gates. Penalty time is added to your final: +${race.missed * RALLY_PENALTY}s.`;
            scoreValue = fmtTimer(race.finalTime);
            valueD = `+${race.missed * RALLY_PENALTY}s (${race.missed} missed)`;
        }
    } else {
        const km = Math.max(0.01, Math.max(race.lapBase, vehicle.progress) / 1000);
        kicker = m.kicker;
        title = 'Mountain miles.';
        sub = 'No clock, no pressure — just snow, ice and the long way home.';
        scoreLabel = 'Distance driven';
        scoreValue = `${km.toFixed(2)} km`;
        labelA = 'Laps completed';
        valueA = `${Math.max(0, race.lap - 1)}`;
        labelB = 'Clean gates (lap)';
        valueB = `${race.missed === 0 && race.nextGate === 8 ? 8 : race.clean} / 8`;
        labelD = 'Driving time';
        valueD = fmtTimer(race.time);
    }

    dom.endKicker.textContent = kicker;
    dom.endTitle.textContent = title;
    dom.endSub.textContent = sub;
    dom.endScoreLabel.textContent = scoreLabel;
    dom.finalTime.textContent = scoreValue;
    dom.recordTag.hidden = !race.record;
    setStat(dom.endLabelA, dom.endA, labelA, valueA);
    setStat(dom.endLabelB, dom.endB, labelB, valueB);
    dom.endTop.textContent = top;
    setStat(dom.endLabelD, dom.endD, labelD, valueD);
    dom.shareFallback.hidden = true;
    dom.shareFeedback.textContent = '';
    shareText = '';
    syncPips();
    setScreenOpen(dom.endScreen, true, true);
}

function goToMenu() {
    if (!world) return;
    closeScreens();
    clearEvent();
    settings.mode = race.mode;
    saveSettings();
    vehicle.reset();
    refreshBests();
    resetRace(settings.mode);
    syncMenuUi();
    world.setEvening(eveningBase());
    orbitAngle = 0;
    setState('menu');
    setScreenOpen(dom.startScreen, true, false);
    resetCamera(true);
    syncCarStatic();
    blurFocus();
    syncHud(true);
    window.setTimeout(() => {
        if (state === 'menu' && dom.startBtn) dom.startBtn.focus({ preventScroll: true });
    }, 60);
}

/* --------------------------------------------------------------------------
   Settings dialog
   -------------------------------------------------------------------------- */
function openSettings(opener) {
    if (!booted || settingsOpen) return;
    if (state === 'driving' || state === 'countdown') {
        pauseGame();
        settingsReturn = 'pause';
    } else if (state === 'paused') {
        settingsReturn = 'pause';
    } else if (state === 'menu') {
        settingsReturn = 'menu';
    } else {
        return;
    }
    settingsOpen = true;
    settingsOpener = opener || document.activeElement;
    setScreenOpen(dom.pauseScreen, false, false);
    syncSettingsUi();
    setScreenOpen(dom.settingsScreen, true, true);
    audio.open();
}

function closeSettings() {
    if (!settingsOpen) return;
    settingsOpen = false;
    setScreenOpen(dom.settingsScreen, false, false);
    saveSettings();
    audio.close();
    if (state === 'paused') {
        setScreenOpen(dom.pauseScreen, true, false);
        const resumeBtn = $('[data-resume]', dom.pauseScreen);
        if (resumeBtn) resumeBtn.focus({ preventScroll: true });
    } else if (state === 'menu') {
        const target = settingsOpener && document.contains(settingsOpener) ? settingsOpener : dom.startBtn;
        if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }
    settingsOpener = null;
}

function resetSettingsToDefault() {
    const keepMode = settings.mode;
    settings = { ...DEFAULT_SETTINGS, mode: keepMode };
    adaptiveTier = 2;
    perfBad = 0;
    perfTimer = 0;
    perfFrames = 0;
    perfGrace = 2.5;
    saveSettings();
    if (audio) audio.setVolume(settings.volume / 100);
    if (world) {
        world.setWeather(settings.weather);
        world.setEvening(eveningBase());
    }
    applyQuality(false);
    syncSettingsUi();
    syncMenuUi();
    toast('Settings reset to defaults');
}

/* --------------------------------------------------------------------------
   Share
   -------------------------------------------------------------------------- */
function buildShareText() {
    if (race.mode === 'free') {
        const km = Math.max(0.01, Math.max(race.lapBase, vehicle.progress) / 1000);
        return `Snow Rally — Free Drive: ${km.toFixed(2)} km around the alpine stage, top speed ${Math.round(race.topSpeed)} km/h. Drive it yourself: ${SHARE_URL}`;
    }
    if (race.mode === 'rally' && race.dnf) {
        return `Snow Rally — Checkpoint Rally: the clock ran out after ${race.clean}/8 clean gates. Think you can beat the mountain? ${SHARE_URL}`;
    }
    const t = fmtLap(race.finalTime);
    if (race.mode === 'rally') {
        return race.missed === 0
            ? `Snow Rally — Checkpoint Rally: clean sweep in ${t}, all 8 gates threaded before the clock ran out. Beat that line: ${SHARE_URL}`
            : `Snow Rally — Checkpoint Rally: finished in ${t} with ${race.clean}/8 clean gates and ${race.missed} missed. Can you run it clean? ${SHARE_URL}`;
    }
    return `Snow Rally — Time Trial: ${t} around the alpine stage with ${race.clean}/8 clean gates and a ${Math.round(race.topSpeed)} km/h top speed. Beat it: ${SHARE_URL}`;
}

function selectShareText() {
    try {
        dom.shareText.focus({ preventScroll: true });
        dom.shareText.select();
    } catch (error) {
        /* Selection is a convenience only. */
    }
}

function copyShareText() {
    dom.shareFallback.hidden = false;
    dom.shareText.value = shareText;
    const finish = (ok) => {
        dom.shareFeedback.textContent = ok ? 'Copied to clipboard — paste it anywhere.' : 'Select the message above and copy it.';
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
        navigator.clipboard.writeText(shareText).then(() => finish(true)).catch(() => {
            selectShareText();
            finish(false);
        });
    } else {
        selectShareText();
        finish(false);
    }
}

function shareResult() {
    if (state !== 'finished') return;
    shareText = buildShareText();
    dom.shareText.value = shareText;
    if (typeof navigator.share === 'function') {
        navigator.share({ title: 'Snow Rally', text: shareText }).then(() => {
            dom.shareFallback.hidden = true;
        }).catch((error) => {
            if (error && error.name === 'AbortError') return;
            copyShareText();
        });
    } else {
        copyShareText();
    }
}

/* --------------------------------------------------------------------------
   Input
   -------------------------------------------------------------------------- */
function clearInput() {
    keys.throttle = false; keys.brake = false; keys.left = false; keys.right = false; keys.handbrake = false;
    touch.throttle = false; touch.brake = false; touch.left = false; touch.right = false; touch.handbrake = false;
    input.throttle = 0; input.brake = 0; input.steer = 0; input.handbrake = false;
    for (let i = 0; i < dom.touchPads.length; i += 1) dom.touchPads[i].classList.remove('is-down');
}

function readInput() {
    input.throttle = (keys.throttle || touch.throttle) ? 1 : 0;
    input.brake = (keys.brake || touch.brake) ? 1 : 0;
    input.steer = ((keys.right || touch.right) ? 1 : 0) - ((keys.left || touch.left) ? 1 : 0);
    input.handbrake = Boolean(keys.handbrake || touch.handbrake);
}

function ensureAudio() {
    if (!audio) return;
    audio.setMuted(muted);
    audio.setVolume(settings.volume / 100);
    if (!audioUnlocked) {
        audioUnlocked = true;
        audio.unlock();
    } else {
        audio.resume();
    }
}

function syncMuteUi() {
    if (!dom.muteBtn) return;
    dom.muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    const label = muted ? 'Unmute sound' : 'Mute sound';
    dom.muteBtn.setAttribute('aria-label', label);
    dom.muteBtn.setAttribute('title', label);
}

function toggleMute() {
    muted = !muted;
    if (audio) audio.setMuted(muted);
    storeSet(MUTE_KEY, muted ? '1' : '0');
    syncMuteUi();
    toast(muted ? 'Sound muted' : 'Sound on');
}

/* Test-only steering aid, enabled with ?debug=1. Keeps the car on the
   racing line so a full lap can be exercised without a human driver. */
function autopilotInput(src, out) {
    if (!debugAuto) return src;
    const N = track.N;
    const ahead = 5 + Math.round(vehicle.speed * 0.5);
    const j = (vehicle.trackIdx + ahead) % N;
    const k = (vehicle.trackIdx + ahead + 12) % N;
    const desired = Math.atan2(track.x[j] - vehicle.x, track.z[j] - vehicle.z);
    const delta = wrapAngle(desired - vehicle.yaw);
    out.steer = clamp(-delta * 2.4, -1, 1);
    const bend = Math.abs(wrapAngle(Math.atan2(track.tx[k], track.tz[k]) - Math.atan2(track.tx[j], track.tz[j])));
    const target = bend > 0.6 ? 8.2 : bend > 0.34 ? 11.2 : bend > 0.18 ? 14 : 17.6;
    out.throttle = vehicle.speed < target ? 1 : 0;
    out.brake = vehicle.speed > target + 2.2 ? 0.8 : 0;
    out.handbrake = false;
    return out;
}

/* --------------------------------------------------------------------------
   Events feed + countdown UI
   -------------------------------------------------------------------------- */
function showEvent(text, kind, duration) {
    if (!dom.event) return;
    dom.event.textContent = text;
    dom.event.classList.remove('is-good', 'is-warn', 'is-bad');
    if (kind) dom.event.classList.add(`is-${kind}`);
    dom.event.classList.add('is-visible');
    window.clearTimeout(eventTimer);
    eventTimer = window.setTimeout(() => {
        dom.event.classList.remove('is-visible');
    }, duration || 1600);
}

function clearEvent() {
    window.clearTimeout(eventTimer);
    if (dom.event) dom.event.classList.remove('is-visible');
}

/* --------------------------------------------------------------------------
   Camera
   -------------------------------------------------------------------------- */
const CAM_CFG = {
    chase: { dist: 6.35, height: 2.45, look: 4.2, fov: 57, fovMax: 73, rate: 5.2, posRate: 10 },
    far: { dist: 9.9, height: 3.75, look: 5.8, fov: 53, fovMax: 68, rate: 4.4, posRate: 8.5 },
    bonnet: { dist: 0, height: 1.17, look: 4.5, fov: 63, fovMax: 79, rate: 16, posRate: 18 }
};

function updateOrbitCamera(dt, radius, height, snap) {
    const wide = state === 'menu' && dom.app.clientWidth > 980 ? 2.2 : 0;
    orbitAngle += dt * (state === 'finished' ? 0.2 : 0.07);
    const ang = vehicle.yaw + 0.72 + orbitAngle;
    const px = vehicle.x + Math.sin(ang) * radius;
    const pz = vehicle.z + Math.cos(ang) * radius;
    const py = Math.max(vehicle.y + height, world.groundHeight(px, pz) + 1.35);
    if (snap) {
        camX = px; camY = py; camZ = pz;
    } else {
        const k = damp(dt, 3.4);
        camX += (px - camX) * k;
        camY += (py - camY) * k;
        camZ += (pz - camZ) * k;
    }
    camera.position.set(camX, camY, camZ);
    /* Aim beside the car so it sits right of centre, clear of the start card. */
    let fx = vehicle.x - camX;
    let fz = vehicle.z - camZ;
    const fl = Math.hypot(fx, fz) || 1;
    fx /= fl;
    fz /= fl;
    const rx = -fz;
    const rz = fx;
    camera.lookAt(vehicle.x - rx * wide * 0.16 * radius, vehicle.y + 0.92, vehicle.z - rz * wide * 0.16 * radius);
    const wantFov = state === 'finished' ? 50 : 52;
    camFov += (wantFov - camFov) * damp(dt, 4);
    if (Math.abs(camera.fov - camFov) > 0.01) {
        camera.fov = camFov;
        camera.updateProjectionMatrix();
    }
    speedBlur = 0;
}

function resetCamera() {
    if (!vehicle || !camera || !world) return;
    if (state === 'menu' || state === 'finished') {
        camYaw = vehicle.yaw;
        orbitAngle = 0;
        camFov = 52;
        updateOrbitCamera(0, state === 'finished' ? 8.4 : 9.8, state === 'finished' ? 2.25 : 2.4, true);
        return;
    }
    camYaw = vehicle.yaw;
    const cfg = CAM_CFG[settings.camera] || CAM_CFG.chase;
    const fx = Math.sin(vehicle.yaw);
    const fz = Math.cos(vehicle.yaw);
    if (settings.camera === 'bonnet') {
        camX = vehicle.x + fx * 0.46;
        camY = vehicle.y + cfg.height;
        camZ = vehicle.z + fz * 0.46;
        lookX = vehicle.x + fx * 14;
        lookY = vehicle.y + 0.85;
        lookZ = vehicle.z + fz * 14;
    } else {
        camX = vehicle.x - fx * cfg.dist;
        camZ = vehicle.z - fz * cfg.dist;
        camY = Math.max(vehicle.y + cfg.height, world.groundHeight(camX, camZ) + 1.25);
        lookX = vehicle.x + fx * cfg.look;
        lookY = vehicle.y + 1.0;
        lookZ = vehicle.z + fz * cfg.look;
    }
    camFov = cfg.fov;
    shake = 0;
    speedBlur = 0;
    camera.fov = camFov;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
    camera.updateProjectionMatrix();
}

function updateChaseCamera(dt) {
    const sens = settings.sensitivity / 100;
    const speed = vehicle.speed;
    const speedN = clamp(speed / 40, 0, 1);
    const view = settings.camera;
    const cfg = CAM_CFG[view] || CAM_CFG.chase;
    const fx = Math.sin(vehicle.yaw);
    const fz = Math.cos(vehicle.yaw);
    const rxv = -fz;
    const rzv = fx;
    let targetFov;

    if (view === 'bonnet') {
        const k = damp(dt, 22);
        const wantX = vehicle.x + fx * 0.46;
        const wantY = vehicle.y + cfg.height + Math.sin(elapsed * 21) * 0.004 * (0.4 + speedN) - clamp(vehicle.longAccel, -6, 6) * 0.0024;
        const wantZ = vehicle.z + fz * 0.46;
        camX += (wantX - camX) * k;
        camY += (wantY - camY) * k;
        camZ += (wantZ - camZ) * k;
        shake *= Math.exp(-dt * 7);
        const amp = 0.004 + speedN * speedN * 0.01 + shake * 0.5;
        const sx = Math.sin(elapsed * 39.7) * amp;
        const sy = Math.sin(elapsed * 47.3 + 0.8) * amp;
        camera.position.set(camX + sx, camY + sy, camZ);
        camera.lookAt(vehicle.x + fx * 18, vehicle.y + 0.82 - vehicle.slopeF * 6.5, vehicle.z + fz * 18);
        camera.rotation.z += clamp(-vehicle.latAccel * 0.0022 - vehicle.steer * 0.012, -0.035, 0.035) * (0.4 + speedN * 0.6);
        targetFov = cfg.fov + (cfg.fovMax - cfg.fov) * Math.pow(speedN, 1.15);
    } else {
        const delta = wrapAngle(vehicle.yaw - camYaw);
        camYaw += delta * damp(dt, cfg.rate * (0.5 + 0.5 * sens));
        const dist = cfg.dist + speedN * 1.05 + vehicle.drift * 0.5;
        const height = cfg.height + speedN * 0.26;
        const wantX = vehicle.x - Math.sin(camYaw) * dist;
        const wantZ = vehicle.z - Math.cos(camYaw) * dist;
        const posK = damp(dt, cfg.posRate * (0.55 + 0.45 * sens));
        camX += (wantX - camX) * posK;
        camZ += (wantZ - camZ) * posK;
        /* Collision-aware height: never let the camera sink into a snowbank. */
        const floor = world.groundHeight(camX, camZ) + 1.25;
        const wantY = Math.max(vehicle.y + height, floor);
        camY += (wantY - camY) * damp(dt, 6.5);

        shake *= Math.exp(-dt * 5.5);
        const amp = 0.011 + speedN * speedN * 0.03 + shake;
        const sx = (Math.sin(elapsed * 36.3) + Math.sin(elapsed * 59.1)) * amp * 0.5;
        const sy = (Math.sin(elapsed * 41.9 + 1.1) + Math.sin(elapsed * 67.7)) * amp * 0.5;
        camera.position.set(camX + sx, camY + sy, camZ - sx * 0.55);

        const lookAhead = cfg.look + speedN * 2.6;
        const side = vehicle.steer * 1.15 + vehicle.drift * 1.4;
        const wantLX = vehicle.x + fx * lookAhead + rxv * side + vehicle.vx * 0.11;
        const wantLZ = vehicle.z + fz * lookAhead + rzv * side + vehicle.vz * 0.11;
        const wantLY = vehicle.y + 1.02 + speedN * 0.12;
        const lookK = damp(dt, 9.5);
        lookX += (wantLX - lookX) * lookK;
        lookY += (wantLY - lookY) * lookK;
        lookZ += (wantLZ - lookZ) * lookK;
        camera.lookAt(lookX, lookY, lookZ);
        targetFov = cfg.fov + (cfg.fovMax - cfg.fov) * Math.pow(speedN, 1.12);
    }

    camFov += (targetFov - camFov) * damp(dt, 3.6);
    if (Math.abs(camera.fov - camFov) > 0.01) {
        camera.fov = camFov;
        camera.updateProjectionMatrix();
    }
    speedBlur = clamp((speed - 11) / 34, 0, 1) * (view === 'bonnet' ? 0.72 : 1);
}

function cycleCamera() {
    const idx = CAMERA_MODES.indexOf(settings.camera);
    settings.camera = CAMERA_MODES[(idx + 1) % CAMERA_MODES.length];
    saveSettings();
    syncSettingsUi();
    resetCamera();
    showEvent(`Camera · ${CAMERA_LABELS[settings.camera]}`, 'good', 1200);
    audio.click();
    if (state === 'paused') renderPaused();
}

function recoverCar() {
    if (state !== 'driving') return;
    vehicle.recover();
    acc = 0;
    shake = 0;
    resetCamera();
    audio.recover();
    showEvent('Recovered to the racing line', 'warn', 1400);
    vibrate(18);
}

/* --------------------------------------------------------------------------
   Car visuals
   -------------------------------------------------------------------------- */
let shadowMix = 0;

function applyCarTransform() {
    car.root.position.set(vehicle.x, vehicle.y, vehicle.z);
    car.root.rotation.y = vehicle.yaw;
}

function syncWorldOpts() {
    const f = worldOpts.focus;
    f.x = vehicle.x;
    f.y = vehicle.y + 0.8;
    f.z = vehicle.z;
    const h = worldOpts.headlights;
    const fx = Math.sin(vehicle.yaw);
    const fz = Math.cos(vehicle.yaw);
    h.x = vehicle.x + fx * 1.0;
    h.y = vehicle.y + 0.8;
    h.z = vehicle.z + fz * 1.0;
    h.yaw = vehicle.yaw;
}

function syncCarStatic() {
    if (!car) return;
    applyCarTransform();
    carState.steer = 0; carState.speed = 0; carState.u = 0; carState.handbrake = true; carState.drift = 0;
    carState.longAccel = 0; carState.latAccel = 0; carState.braking = false;
    carState.surfaceRough = SURFACE_ROUGH[vehicle.surface] === undefined ? 0.4 : SURFACE_ROUGH[vehicle.surface];
    car.update(0.016, carState);
    syncWorldOpts();
}

function updateCarVisual(dt) {
    applyCarTransform();
    carState.steer = vehicle.steer;
    carState.speed = vehicle.speed;
    carState.u = vehicle.u;
    carState.handbrake = vehicle.handbrakeOn || state === 'menu';
    carState.drift = vehicle.drift;
    carState.longAccel = vehicle.longAccel;
    carState.latAccel = vehicle.latAccel;
    carState.braking = vehicle.braking || state === 'finished' || state === 'countdown';
    carState.surfaceRough = SURFACE_ROUGH[vehicle.surface] === undefined ? 0.4 : SURFACE_ROUGH[vehicle.surface];
    const shadowTarget = (tier === 0 || !settings.shadows) ? 1 : 0;
    shadowMix += (shadowTarget - shadowMix) * damp(dt, 5);
    carState.shadowOpacity = 0.3 + shadowMix * 0.52;
    const snowTarget = world.weather.snow > 0.04 ? Math.min(1, 0.32 + world.weather.snow * 0.78) : 0;
    carState.snow += (snowTarget - carState.snow) * damp(dt, snowTarget > carState.snow ? 0.075 : 0.16);
    car.update(dt, carState);
    syncWorldOpts();
}

/* --------------------------------------------------------------------------
   Checkpoint gates + progress
   -------------------------------------------------------------------------- */
const gateHit = { clean: false, lat: 0 };

function evaluateGate(gate, px, pz) {
    const d0 = (px - gate.x) * gate.tx + (pz - gate.z) * gate.tz;
    const d1 = (vehicle.x - gate.x) * gate.tx + (vehicle.z - gate.z) * gate.tz;
    let t = 0.5;
    if (d1 > d0 && d1 - d0 > 1e-5) t = clamp(-d0 / (d1 - d0), 0, 1);
    const ix = px + (vehicle.x - px) * t;
    const iz = pz + (vehicle.z - pz) * t;
    gateHit.lat = Math.abs((ix - gate.x) * gate.rx + (iz - gate.z) * gate.rz);
    gateHit.clean = gateHit.lat <= gate.halfWidth;
    return gateHit;
}

function resolveGate(clean) {
    const idx = race.nextGate;
    if (idx >= 8) return;
    const gate = track.gates[idx];
    const id = race.mode;
    if (clean) {
        race.gates[idx] = 1;
        race.clean += 1;
        world.props.setGateState(idx + 1, 'passed');
        if (id === 'rally') {
            const before = race.clock;
            race.clock = Math.min(RALLY_CAP, race.clock + RALLY_BONUS);
            const gained = Math.max(0, Math.round(race.clock - before));
            showEvent(`Gate ${gate.label} clean · +${gained}s on the clock`, 'good', 1650);
        } else if (id === 'free') {
            showEvent(`Gate ${gate.label} threaded clean`, 'good', 1400);
        } else {
            showEvent(`Gate ${gate.label} clean`, 'good', 1400);
        }
        audio.checkpoint(true, idx);
        vibrate(14);
    } else {
        race.gates[idx] = 2;
        race.missed += 1;
        world.props.setGateState(idx + 1, 'missed');
        if (id === 'rally') {
            race.penalty += RALLY_PENALTY;
            showEvent(`Gate ${gate.label} missed · +${RALLY_PENALTY}s penalty, no clock bonus`, 'bad', 2300);
        } else if (id === 'free') {
            showEvent(`Gate ${gate.label} missed the clean line`, 'warn', 1700);
        } else {
            race.penalty += 3;
            showEvent(`Gate ${gate.label} missed · +3s penalty`, 'bad', 2000);
        }
        audio.missed();
        vibrate([24, 28, 44]);
    }
    race.nextGate = idx + 1;
    if (race.nextGate < 8) world.props.setGateState(race.nextGate + 1, 'next');
    syncPips();
}

function checkProgress(px, pz) {
    const L = track.L;
    const p = vehicle.progress - race.lapBase;
    if (p >= L) {
        if (race.mode === 'free') {
            let cleanLastLap = 0;
            for (let g = 0; g < 8; g += 1) {
                if (race.gates[g] === 1) cleanLastLap += 1;
            }
            race.lap += 1;
            race.lapBase += L;
            race.freeClean += cleanLastLap;
            race.clean = 0;
            race.missed = 0;
            race.nextGate = 0;
            race.gates.fill(0);
            resetGateLights();
            syncPips();
            showEvent(`Lap ${race.lap - 1} complete — keep cruising`, 'good', 2400);
            audio.checkpoint(true, 0);
            vibrate(20);
        } else {
            finishRace(false);
            return;
        }
    }
    if (race.nextGate >= 8) return;
    const gate = track.gates[race.nextGate];
    if (p < gate.p) return;
    const hit = evaluateGate(gate, px, pz);
    resolveGate(hit.clean);
}

function handleImpact(dt) {
    if (impactCooldown > 0) impactCooldown -= dt;
    if (vehicle.impact <= 0.9 || impactCooldown > 0) return;
    const strength = vehicle.impact;
    impactCooldown = 0.24;
    race.impacts += 1;
    const side = vehicle.impactSide || 1;
    const idx = vehicle.trackIdx;
    world.impactBurst(
        vehicle.impactX, vehicle.impactY, vehicle.impactZ, strength,
        -track.rx[idx] * side, -track.rz[idx] * side,
        vehicle.vx, vehicle.vz
    );
    audio.impact(clamp(strength / 9, 0.18, 1));
    shake = Math.min(0.5, shake + clamp(strength * 0.028, 0.03, 0.32));
    vibrate(clamp(strength * 8, 14, 60));
}

/* --------------------------------------------------------------------------
   Frame-step logic: countdown + driving
   -------------------------------------------------------------------------- */
function updateCountdown(dt) {
    readInput();
    const before = Math.ceil(race.countdown);
    race.countdown -= dt * timeScale;
    world.setEvening(eveningBase());
    if (race.countdown <= 0) {
        race.countdown = 0;
        race.goTimer = 0.95;
        setState('driving');
        showCountdown('GO!', MODES[race.mode].name, MODES[race.mode].tip, true);
        audio.countdown(0);
        vibrate([26, 26, 60]);
        syncPips();
        updateChaseCamera(dt);
        syncHud(false);
        return;
    }
    const after = Math.ceil(race.countdown);
    if (after !== before) {
        showCountdown(String(after), MODES[race.mode].name, MODES[race.mode].tip, false);
        audio.countdown(after);
        vibrate(10);
    }
    updateChaseCamera(dt);
    syncHud(false);
}

function updateDriving(dt) {
    readInput();
    const m = MODES[race.mode];
    const gripMul = world.weather.grip;
    const drift = settings.tod === 'day' ? 0.1 : 0.06;
    world.setEvening(clamp(eveningBase() + clamp(race.time / 300, 0, 1) * drift, 0, 1));
    acc += dt * timeScale;
    let steps = 0;
    while (acc >= FIXED && steps < 12) {
        const px = vehicle.x;
        const pz = vehicle.z;
        vehicle.step(FIXED, autopilotInput(input, driveInput), gripMul);
        race.time += FIXED;
        if (vehicle.speedKmh > race.topSpeed) race.topSpeed = vehicle.speedKmh;
        handleImpact(FIXED);
        if (m.clock) {
            race.clock -= FIXED;
            if (race.clock <= 8) {
                race.clockWarn -= FIXED;
                if (race.clockWarn <= 0) {
                    race.clockWarn = 1;
                    audio.penaltyWarn();
                }
            }
            if (race.clock <= 0) {
                race.clock = 0;
                acc = 0;
                finishRace(true);
                break;
            }
        }
        checkProgress(px, pz);
        if (state !== 'driving') {
            acc = 0;
            break;
        }
        acc -= FIXED;
        steps += 1;
    }
    if (steps >= 12) acc = 0;
    if (state !== 'driving') return;
    if (race.goTimer > 0) {
        race.goTimer -= dt;
        if (race.goTimer <= 0) clearCountdown();
    }
    world.emitSpray(vehicle, dt);
    updateChaseCamera(dt);
    syncHud(false);
}

/* --------------------------------------------------------------------------
   Audio state per frame
   -------------------------------------------------------------------------- */
function updateAudioState() {
    if (!audio) return;
    const active = state === 'driving' || state === 'countdown';
    const surf = SURFACES[vehicle.surface] || SURFACES[1];
    const speedN = clamp(vehicle.speed / 35, 0, 1);
    audioState.active = active;
    audioState.throttle = state === 'driving' ? vehicle.thr : 0;
    audioState.rpm = active ? vehicle.rpm : 0.2;
    audioState.speed = active ? vehicle.speed : 0;
    audioState.hiss = active ? clamp(surf.hiss * (0.3 + speedN * 0.7), 0, 1) : 0;
    audioState.slip = active ? clamp(vehicle.drift * 1.25 + (vehicle.handbrakeOn ? 0.35 : 0) + vehicle.wheelSlip * 0.22, 0, 1) : 0;
    audioState.weather = world.weather.snow;
    audio.update(audioState);
}

/* --------------------------------------------------------------------------
   HUD
   -------------------------------------------------------------------------- */
function syncPips() {
    if (!pips.length) return;
    const highlight = state !== 'finished';
    for (let i = 0; i < pips.length; i += 1) {
        const g = race.gates[i];
        let cls = '';
        if (g === 1) cls = 'is-passed';
        else if (g === 2) cls = 'is-missed';
        else if (i === race.nextGate && highlight) cls = 'is-next';
        if (pips[i].className !== cls) pips[i].className = cls;
    }
    if (dom.hudGates) dom.hudGates.textContent = `${Math.min(8, race.nextGate)} / 8`;
}

function syncHud(force) {
    if (!vehicle || !world) return;
    const modeId = race.mode;
    const m = MODES[modeId];
    const timer = fmtTimer(modeId === 'free' ? race.time : race.time + race.penalty);
    if (force || timer !== hudCache.timer) {
        hudCache.timer = timer;
        dom.hudTimer.textContent = timer;
    }
    const timerLabel = modeId === 'free' ? 'Drive time' : 'Time';
    if (force || timerLabel !== hudCache.timerLabel) {
        hudCache.timerLabel = timerLabel;
        dom.hudTimerLabel.textContent = timerLabel;
    }
    const best = modeId === 'trial' ? bests.trial : modeId === 'rally' ? bests.rally : null;
    const bestKey = `${modeId}|${best}`;
    if (force || bestKey !== hudCache.best) {
        hudCache.best = bestKey;
        if (dom.hudBestSmall && dom.hudBestSmall.firstChild) {
            dom.hudBestSmall.firstChild.nodeValue = modeId === 'free' ? 'No clock · ' : 'Best ';
        }
        dom.hudBest.textContent = modeId === 'free' ? 'cruise' : fmtLap(best);
    }
    const clockShown = Boolean(m.clock);
    if (force || clockShown !== hudCache.clockShown) {
        hudCache.clockShown = clockShown;
        dom.clockCard.hidden = !clockShown;
    }
    if (clockShown) {
        const clock = fmtClock(race.clock);
        if (force || clock !== hudCache.clock) {
            hudCache.clock = clock;
            dom.hudClock.textContent = clock;
        }
        const low = race.clock <= 8;
        if (force || low !== hudCache.clockLow) {
            hudCache.clockLow = low;
            dom.clockCard.classList.toggle('is-low', low);
        }
        const sub = race.clock >= RALLY_CAP - 0.01 ? 'Clock maxed · clean gate +14s' : 'Clean gate +14s';
        if (force || sub !== hudCache.clockSub) {
            hudCache.clockSub = sub;
            dom.hudClockSub.textContent = sub;
        }
    }
    const speed = Math.round(vehicle.speedKmh);
    if (force || speed !== hudCache.speed) {
        hudCache.speed = speed;
        dom.hudSpeed.textContent = String(clamp(speed, 0, 999)).padStart(3, '0');
    }
    const gear = vehicle.gear === -1 ? 'R' : vehicle.gear === 0 ? 'N' : String(vehicle.gear);
    if (force || gear !== hudCache.gear) {
        hudCache.gear = gear;
        dom.hudGear.textContent = gear;
        dom.hudGear.setAttribute('data-gear', gear);
    }
    const surfIdx = vehicle.surface;
    if (force || surfIdx !== hudCache.surface) {
        hudCache.surface = surfIdx;
        dom.hudSurface.textContent = SURFACE_NAMES[surfIdx] || 'Snow';
        dom.hudSurface.setAttribute('data-surface', SURFACE_IDS[surfIdx] || 'compacted');
    }
    const surf = SURFACES[surfIdx] || SURFACES[1];
    const pct = Math.round(clamp((surf.grip / 9.5) * world.weather.grip, 0, 1) * 100);
    if (force || pct !== hudCache.gripPct) {
        hudCache.gripPct = pct;
        dom.hudGrip.style.width = `${clamp(pct, 6, 100)}%`;
        dom.hudGripBar.setAttribute('data-level', pct >= 62 ? 'high' : pct >= 38 ? 'mid' : 'low');
        dom.hudGripLabel.textContent = `Traction ${pct}%`;
    }
    const weatherText = `${WEATHER_PRESETS[settings.weather].label}${settings.tod === 'dusk' ? ' · Dusk' : ''}`;
    if (force || weatherText !== hudCache.weather) {
        hudCache.weather = weatherText;
        dom.hudWeather.textContent = weatherText;
    }
    const modeText = m.name;
    if (force || modeText !== hudCache.mode) {
        hudCache.mode = modeText;
        dom.hudMode.textContent = modeText;
    }
}

/* --------------------------------------------------------------------------
   UI sync: settings + start menu
   -------------------------------------------------------------------------- */
function setSeg(selector, attr, value) {
    const nodes = $$(selector);
    for (let i = 0; i < nodes.length; i += 1) {
        const on = nodes[i].getAttribute(attr) === value;
        nodes[i].classList.toggle('is-active', on);
        nodes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
}

function syncSettingsUi() {
    setSeg('[data-quality]', 'data-quality', settings.quality);
    setSeg('[data-particles]', 'data-particles', settings.particles);
    setSeg('[data-camera]', 'data-camera', settings.camera);
    if (dom.setShadows) dom.setShadows.checked = settings.shadows;
    if (dom.setBlur) dom.setBlur.checked = settings.motionBlur;
    if (dom.setVibrate) dom.setVibrate.checked = settings.vibrate;
    if (dom.setFps) dom.setFps.checked = settings.fps;
    if (dom.setSensitivity) {
        dom.setSensitivity.value = String(settings.sensitivity);
        dom.sensOut.textContent = `${(settings.sensitivity / 100).toFixed(2)}×`;
    }
    if (dom.setVolume) {
        dom.setVolume.value = String(settings.volume);
        dom.volOut.textContent = `${settings.volume}%`;
    }
    if (dom.fpsBox) dom.fpsBox.hidden = !settings.fps;
    updateQualityHint();
}

function syncMenuUi() {
    setSeg('[data-mode]', 'data-mode', settings.mode);
    setSeg('[data-weather]', 'data-weather', settings.weather);
    setSeg('[data-tod]', 'data-tod', settings.tod);
    if (dom.bestTrial) dom.bestTrial.textContent = bests.trial ? `Best ${fmtLap(bests.trial)}` : 'Best —';
    if (dom.bestRally) dom.bestRally.textContent = bests.rally ? `Best ${fmtLap(bests.rally)}` : 'No clean run yet';
    if (dom.bestFree) dom.bestFree.textContent = 'Untimed';
    if (dom.startRecordMode) dom.startRecordMode.textContent = MODES[settings.mode].startLabel;
    if (dom.startBest) {
        dom.startBest.textContent = settings.mode === 'free'
            ? 'Untimed'
            : fmtLap(settings.mode === 'trial' ? bests.trial : bests.rally);
    }
}

/* --------------------------------------------------------------------------
   Keyboard + touch input
   -------------------------------------------------------------------------- */
function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function onKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const action = KEYMAP[event.code];
    const drivingStates = state === 'driving' || state === 'countdown';
    if (action && drivingStates && !isTypingTarget(event.target)) {
        event.preventDefault();
        ensureAudio();
        if (!event.repeat) keys[action] = true;
        return;
    }
    if (isTypingTarget(event.target)) return;
    if (event.code === 'Escape' || event.code === 'KeyP') {
        if (event.repeat) return;
        if (settingsOpen) {
            event.preventDefault();
            closeSettings();
            return;
        }
        if (state === 'paused') {
            event.preventDefault();
            resumeGame();
            return;
        }
        if (drivingStates) {
            event.preventDefault();
            pauseGame();
            return;
        }
        return;
    }
    if (event.code === 'KeyM') {
        if (!event.repeat) toggleMute();
        return;
    }
    if (drivingStates) {
        if (event.code === 'KeyR' && !event.repeat) {
            event.preventDefault();
            recoverCar();
            return;
        }
        if (event.code === 'KeyC' && !event.repeat) {
            event.preventDefault();
            cycleCamera();
            return;
        }
    }
    if (event.code === 'Enter' && state === 'finished' && !event.repeat) {
        const target = event.target;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
        event.preventDefault();
        startRun(race.mode);
    }
}

function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (action) keys[action] = false;
}

/* --------------------------------------------------------------------------
   Frame-rate sampling + adaptive quality
   -------------------------------------------------------------------------- */
function measureFrame(dt) {
    fpsFrames += 1;
    fpsAccum += dt;
    if (fpsAccum >= 0.5) {
        const inst = fpsFrames / fpsAccum;
        fpsFrames = 0;
        fpsAccum = 0;
        if (dom.fpsBox) {
            dom.fpsBox.hidden = !settings.fps;
            if (settings.fps) dom.fpsValue.textContent = String(Math.round(inst));
        }
    }
    if (state === 'paused' || state === 'boot' || state === 'finished') return;
    if (perfGrace > 0) {
        perfGrace -= dt;
        return;
    }
    perfTimer += dt;
    perfFrames += 1;
    if (perfTimer >= 2.0) {
        const avg = perfFrames / perfTimer;
        perfTimer = 0;
        perfFrames = 0;
        if (settings.quality === 'auto' && adaptiveTier > 0 && avg < 36) {
            perfBad += 1;
            if (perfBad >= 2) {
                adaptiveTier -= 1;
                perfBad = 0;
                perfGrace = 3.5;
                applyQuality(false);
                toast(`Graphics lowered to ${TIER_LABELS[TIER_NAMES[tier]]} to keep the rally smooth.`);
            }
        } else {
            perfBad = 0;
        }
    }
}

/* --------------------------------------------------------------------------
   Main loop
   -------------------------------------------------------------------------- */
function frame(now) {
    raf = window.requestAnimationFrame(frame);
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (!(dt > 0)) dt = 0.016;
    if (dt > 0.1) dt = 0.1;
    elapsed += dt;
    if (state === 'boot' || state === 'paused') return;
    const frameDt = Math.min(dt, 0.05);
    measureFrame(dt);

    if (state === 'driving') {
        updateDriving(frameDt);
    } else if (state === 'countdown') {
        updateCountdown(frameDt);
    } else {
        if (race.goTimer > 0) {
            race.goTimer = 0;
            clearCountdown();
        }
        updateOrbitCamera(frameDt, state === 'finished' ? 8.4 : 9.8, state === 'finished' ? 2.25 : 2.4, false);
        if (state === 'menu') {
            world.setEvening(eveningBase());
            syncHud(false);
        }
    }
    if (state === 'paused' || state === 'boot') return;
    updateCarVisual(frameDt);
    updateAudioState();
    world.update(frameDt, elapsed, camera, worldOpts);
    renderOpts.speedBlur = speedBlur;
    world.render(camera, renderOpts);
}

/* --------------------------------------------------------------------------
   UI bindings
   -------------------------------------------------------------------------- */
function bindUi() {
    dom.muteBtn.addEventListener('click', () => {
        ensureAudio();
        toggleMute();
    });
    dom.pauseBtn.addEventListener('click', () => {
        if (state === 'paused') resumeGame();
        else pauseGame();
    });
    $$('[data-open-settings]').forEach((btn) => btn.addEventListener('click', () => openSettings(btn)));
    $$('[data-close-settings]').forEach((btn) => btn.addEventListener('click', closeSettings));
    dom.resetSettingsBtn.addEventListener('click', () => {
        audio.click();
        resetSettingsToDefault();
    });

    /* Start screen */
    $$('[data-mode]').forEach((btn) => btn.addEventListener('click', () => {
        const id = btn.dataset.mode;
        if (!MODES[id] || settings.mode === id) return;
        ensureAudio();
        settings.mode = id;
        saveSettings();
        syncMenuUi();
        audio.open();
        vibrate(6);
    }));
    $$('[data-weather]').forEach((btn) => btn.addEventListener('click', () => {
        const w = btn.dataset.weather;
        if (!WEATHER_PRESETS[w] || settings.weather === w) return;
        ensureAudio();
        settings.weather = w;
        saveSettings();
        syncMenuUi();
        if (state === 'menu') world.setWeather(w);
        audio.click();
    }));
    $$('[data-tod]').forEach((btn) => btn.addEventListener('click', () => {
        const t = btn.dataset.tod === 'dusk' ? 'dusk' : 'day';
        if (settings.tod === t) return;
        ensureAudio();
        settings.tod = t;
        saveSettings();
        syncMenuUi();
        if (state === 'menu' || state === 'countdown') world.setEvening(eveningBase());
        audio.click();
    }));
    dom.startBtn.addEventListener('click', () => startRun(settings.mode));

    /* Pause screen */
    dom.resumeBtn.addEventListener('click', resumeGame);
    dom.restartBtn.addEventListener('click', () => {
        audio.click();
        startRun(race.mode);
    });
    dom.endDriveBtn.addEventListener('click', () => {
        if (state !== 'paused') return;
        audio.click();
        setScreenOpen(dom.pauseScreen, false, false);
        pausedFrom = 'driving';
        audio.resume();
        finishRace(false);
    });

    /* Results */
    dom.againBtn.addEventListener('click', () => {
        audio.click();
        startRun(race.mode);
    });
    dom.changeModeBtn.addEventListener('click', () => {
        audio.click();
        goToMenu();
    });
    dom.shareBtn.addEventListener('click', () => {
        audio.click();
        shareResult();
    });

    /* Settings */
    $$('[data-quality]').forEach((btn) => btn.addEventListener('click', () => {
        const q = btn.dataset.quality;
        if (q === settings.quality) return;
        ensureAudio();
        settings.quality = q;
        adaptiveTier = 2;
        perfBad = 0;
        perfTimer = 0;
        perfFrames = 0;
        perfGrace = 2.5;
        saveSettings();
        applyQuality(true);
        syncSettingsUi();
        audio.click();
    }));
    $$('[data-particles]').forEach((btn) => btn.addEventListener('click', () => {
        const p = btn.dataset.particles;
        if (p === settings.particles) return;
        settings.particles = p;
        saveSettings();
        particlesTier = PARTICLE_INDEX[p] === undefined ? 2 : PARTICLE_INDEX[p];
        if (world) world.particles.setQuality(particlesTier);
        syncSettingsUi();
        audio.click();
        renderPaused();
    }));
    $$('[data-camera]').forEach((btn) => btn.addEventListener('click', () => {
        const c = btn.dataset.camera;
        if (!CAM_CFG[c] || c === settings.camera) return;
        settings.camera = c;
        saveSettings();
        syncSettingsUi();
        resetCamera();
        audio.click();
        renderPaused();
    }));
    dom.setShadows.addEventListener('change', () => {
        settings.shadows = Boolean(dom.setShadows.checked);
        saveSettings();
        if (world) world.setShadows(settings.shadows);
        audio.click();
        renderPaused();
    });
    dom.setBlur.addEventListener('change', () => {
        settings.motionBlur = Boolean(dom.setBlur.checked);
        saveSettings();
        if (world) world.setMotionBlur(settings.motionBlur);
        audio.click();
    });
    dom.setVibrate.addEventListener('change', () => {
        settings.vibrate = Boolean(dom.setVibrate.checked);
        saveSettings();
        if (settings.vibrate) vibrate(12);
        audio.click();
    });
    dom.setFps.addEventListener('change', () => {
        settings.fps = Boolean(dom.setFps.checked);
        saveSettings();
        if (dom.fpsBox) dom.fpsBox.hidden = !settings.fps;
        audio.click();
    });
    dom.setSensitivity.addEventListener('input', () => {
        settings.sensitivity = clamp(Math.round((Number(dom.setSensitivity.value) || 100) / 5) * 5, 40, 200);
        dom.sensOut.textContent = `${(settings.sensitivity / 100).toFixed(2)}×`;
        saveSettings();
    });
    dom.setVolume.addEventListener('input', () => {
        ensureAudio();
        settings.volume = clamp(Math.round((Number(dom.setVolume.value) || 0) / 5) * 5, 0, 100);
        dom.volOut.textContent = `${settings.volume}%`;
        if (audio) audio.setVolume(settings.volume / 100);
        saveSettings();
    });
    dom.setVolume.addEventListener('change', () => audio.click());

    /* Keyboard */
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', () => {
        clearInput();
        if (state === 'driving' || state === 'countdown') pauseGame();
    });

    /* Touch pads: multi-touch, pointer capture, no page scroll while driving */
    for (let i = 0; i < dom.touchPads.length; i += 1) {
        const btn = dom.touchPads[i];
        const action = TOUCHMAP[btn.dataset.touch];
        if (!action) continue;
        const press = (event) => {
            if (event.pointerType === 'mouse' && event.button !== 0) return;
            event.preventDefault();
            ensureAudio();
            touch[action] = true;
            btn.classList.add('is-down');
            try {
                btn.setPointerCapture(event.pointerId);
            } catch (error) {
                /* Pointer capture is a nicety, not a requirement. */
            }
            vibrate(5);
        };
        const release = (event) => {
            if (event && event.cancelable) event.preventDefault();
            touch[action] = false;
            btn.classList.remove('is-down');
        };
        btn.addEventListener('pointerdown', press, { passive: false });
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointercancel', release);
        btn.addEventListener('lostpointercapture', () => {
            touch[action] = false;
            btn.classList.remove('is-down');
        });
        btn.addEventListener('contextmenu', (event) => event.preventDefault());
    }

    /* First gesture unlocks WebAudio (autoplay policy). */
    window.addEventListener('pointerdown', ensureAudio, { passive: true });

    /* Tab switches pause the run; audio rests while hidden. */
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            clearInput();
            if (state === 'driving' || state === 'countdown') pauseGame();
            if (audio && state !== 'driving' && state !== 'countdown') audio.suspend();
        } else if (booted) {
            if (state !== 'paused' && audio) audio.resume();
            lastTime = performance.now();
        }
    });

    /* WebGL context loss: pause and explain instead of freezing silently. */
    dom.canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        if (state === 'driving' || state === 'countdown') pauseGame();
        toast('Graphics context was lost. Reload the page if the scene does not return.');
    }, false);
    dom.canvas.addEventListener('webglcontextrestored', () => {
        lastTime = performance.now();
        toast('Graphics restored');
        renderPaused();
    }, false);
}

function bindResize() {
    const onResize = () => {
        if (!booted) return;
        applySize();
        renderPaused();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => {
        window.setTimeout(onResize, 180);
    });
}

/* --------------------------------------------------------------------------
   Debug hooks (?debug=1) — used by the automated QA runs
   -------------------------------------------------------------------------- */
function installDebug() {
    if (!debugMode) return;
    window.__snowRallyDebug = {
        get state() { return state; },
        get vehicle() { return vehicle; },
        get race() { return race; },
        get tier() { return tier; },
        get autoTier() { return autoTier; },
        get settings() { return settings; },
        get world() { return world; },
        get camera() { return camera; },
        get audio() { return audio; },
        track,
        startRun,
        goToMenu,
        resolveGate,
        autopilot(on) { debugAuto = Boolean(on); },
        timeScale(n) { timeScale = clamp(Number(n) || 1, 0.25, 8); },
        skipCountdown() {
            if (state === 'countdown') race.countdown = 0.001;
        },
        endRun() {
            if (state === 'driving' || state === 'countdown') finishRace(false);
        }
    };
}

/* --------------------------------------------------------------------------
   DOM cache + boot
   -------------------------------------------------------------------------- */
function cacheDom() {
    dom.app = $('#snowRally');
    dom.canvas = $('#rallyCanvas');
    dom.boot = $('#bootScreen');
    dom.bootStatus = $('[data-boot-status]');
    dom.bootBack = $('[data-boot-back]');
    dom.muteBtn = $('[data-mute]');
    dom.pauseBtn = $('[data-pause]');
    dom.hudTimerLabel = $('[data-hud-timer-label]');
    dom.hudTimer = $('[data-hud-timer]');
    dom.hudBest = $('[data-hud-best]');
    dom.hudBestSmall = dom.hudBest ? dom.hudBest.parentElement : null;
    dom.clockCard = $('.sr-hudcard--clock');
    dom.hudClock = $('[data-hud-clock]');
    dom.hudClockSub = $('[data-hud-clock-sub]');
    dom.hudPipsRow = $('[data-hud-pips]');
    dom.hudGates = $('[data-hud-gates]');
    dom.hudMode = $('[data-hud-mode]');
    dom.hudWeather = $('[data-hud-weather]');
    dom.hudSurface = $('[data-hud-surface]');
    dom.hudSpeed = $('[data-hud-speed]');
    dom.hudGear = $('[data-hud-gear]');
    dom.hudGripBar = $('.sr-grip');
    dom.hudGrip = $('[data-hud-grip]');
    dom.hudGripLabel = $('[data-hud-grip-label]');
    dom.fpsBox = $('[data-hud-fps]');
    dom.fpsValue = $('[data-fps-value]');
    dom.countdown = $('#countdown');
    dom.countdownLabel = $('[data-countdown-label]');
    dom.countdownValue = $('[data-countdown-value]');
    dom.countdownSub = $('[data-countdown-sub]');
    dom.event = $('#eventFeed');
    dom.startScreen = $('#startScreen');
    dom.startBtn = $('[data-start]');
    dom.startRecordMode = $('[data-start-record-mode]');
    dom.startBest = $('[data-start-best]');
    dom.bestTrial = $('[data-mode-best="trial"]');
    dom.bestRally = $('[data-mode-best="rally"]');
    dom.bestFree = $('[data-mode-best="free"]');
    dom.pauseScreen = $('#pauseScreen');
    dom.pauseMode = $('[data-pause-mode]');
    dom.pauseTime = $('[data-pause-time]');
    dom.pauseGates = $('[data-pause-gates]');
    dom.pauseSurface = $('[data-pause-surface]');
    dom.pauseBest = $('[data-pause-best]');
    dom.resumeBtn = $('[data-resume]');
    dom.restartBtn = $('[data-restart]');
    dom.endDriveBtn = $('[data-end-drive]');
    dom.settingsScreen = $('#settingsScreen');
    dom.qualityHint = $('[data-quality-hint]');
    dom.setShadows = $('[data-set="shadows"]');
    dom.setBlur = $('[data-set="motionBlur"]');
    dom.setVibrate = $('[data-set="vibrate"]');
    dom.setFps = $('[data-set="fps"]');
    dom.setSensitivity = $('[data-set="sensitivity"]');
    dom.sensOut = $('[data-sensitivity-out]');
    dom.setVolume = $('[data-set="volume"]');
    dom.volOut = $('[data-volume-out]');
    dom.resetSettingsBtn = $('[data-reset-settings]');
    dom.endScreen = $('#endScreen');
    dom.endKicker = $('[data-end-kicker]');
    dom.endTitle = $('[data-end-title]');
    dom.endSub = $('[data-end-sub]');
    dom.endScoreLabel = $('[data-end-score-label]');
    dom.finalTime = $('[data-final-time]');
    dom.recordTag = $('[data-record-tag]');
    dom.endLabelA = $('[data-end-label-a]');
    dom.endA = $('[data-end-a]');
    dom.endLabelB = $('[data-end-label-b]');
    dom.endB = $('[data-end-b]');
    dom.endTop = $('[data-end-top]');
    dom.endLabelD = $('[data-end-label-d]');
    dom.endD = $('[data-end-d]');
    dom.againBtn = $('[data-again]');
    dom.changeModeBtn = $('[data-change-mode]');
    dom.shareBtn = $('[data-share]');
    dom.shareFallback = $('[data-share-fallback]');
    dom.shareText = $('[data-share-text]');
    dom.shareFeedback = $('[data-share-feedback]');
    dom.touchControls = $('#touchControls');
    dom.touchPads = $$('[data-touch]');
    pips.length = 0;
    if (dom.hudPipsRow) {
        const children = dom.hudPipsRow.children;
        for (let i = 0; i < children.length; i += 1) pips.push(children[i]);
    }
}

function setBootStatus(text) {
    if (dom.bootStatus) dom.bootStatus.textContent = text;
}

function showBootError(error) {
    state = 'boot';
    if (dom.boot) {
        dom.boot.hidden = false;
        dom.boot.classList.remove('is-hidden');
    }
    setBootStatus('Snow Rally could not start 3D in this browser. WebGL 2 is required — try enabling hardware acceleration or updating your browser.');
    if (dom.bootBack) dom.bootBack.hidden = false;
    if (error && window.console) {
        console.error('[Snow Rally] 3D boot failed:', error && error.message ? error.message : error);
    }
}

async function boot() {
    cacheDom();
    debugMode = /[?&]debug=1\b/.test(window.location.search);
    const tBoot = performance.now();
    const bootMark = (label) => {
        if (debugMode) console.info(`[Snow Rally] boot ${label}: ${Math.round(performance.now() - tBoot)} ms`);
    };
    settings = loadSettings();
    muted = loadMuted();
    syncMuteUi();
    setBootStatus('Surveying the alpine pass…');
    await nextPaint();

    try {
        track = createTrack();
        bootMark('createTrack');
        vehicle = createVehicle(track);
        bootMark('createVehicle');
        audio = createAudio();
        audio.setMuted(muted);
        audio.setVolume(settings.volume / 100);
    } catch (error) {
        showBootError(error);
        return;
    }

    bootMark('track/vehicle/audio');
    setBootStatus('Packing snow and raising the gates…');
    await nextPaint();
    try {
        world = createWorld({ canvas: dom.canvas, track, quality: 1 });
    } catch (error) {
        showBootError(error);
        return;
    }
    bootMark('createWorld');
    camera = new THREE.PerspectiveCamera(58, 1, 0.25, 1500);

    setBootStatus('Polishing the rally car…');
    await nextPaint();
    try {
        car = createCar();
        world.scene.add(car.root);
    } catch (error) {
        showBootError(error);
        return;
    }

    autoTier = autoSuggestTier(world.renderer);
    adaptiveTier = 2;
    tier = -1;
    world.setWeatherImmediate(settings.weather);
    world.setEveningImmediate(eveningBase());
    vehicle.reset();
    refreshBests();
    applyQuality(false);
    applySize();
    resetRace(settings.mode);

    syncMenuUi();
    syncSettingsUi();
    bindUi();
    bindResize();
    installDebug();

    orbitAngle = 0;
    resetCamera();
    syncCarStatic();
    syncHud(true);
    setBootStatus('Warming the engine…');
    await nextPaint();

    /* First settled frame, rendered behind the boot overlay. */
    elapsed = 0;
    updateCarVisual(0.016);
    updateAudioState();
    bootMark('setup before first frame');
    world.update(0.016, 0, camera, worldOpts);
    bootMark('first update');
    /* Front-load shader compilation of every material behind the boot screen. */
    world.precompile(camera);
    bootMark('precompile');
    renderOpts.speedBlur = 0;
    if (debugMode) renderOpts.profile = true;
    world.render(camera, renderOpts);
    delete renderOpts.profile;
    bootMark('first frame rendered');

    booted = true;
    setState('menu');
    dom.startBtn.disabled = false;
    window.setTimeout(() => {
        if (dom.boot) dom.boot.classList.add('is-hidden');
        window.setTimeout(() => {
            if (dom.boot) dom.boot.hidden = true;
        }, 700);
    }, 160);
    lastTime = performance.now();
    raf = window.requestAnimationFrame(frame);
    window.setTimeout(() => {
        if (state === 'menu' && dom.startBtn) dom.startBtn.focus({ preventScroll: true });
    }, 760);
    if (debugMode) console.info('[Snow Rally] debug hooks ready at window.__snowRallyDebug');
}

boot().catch((error) => showBootError(error));
