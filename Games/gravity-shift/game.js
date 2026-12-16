/* ==========================================================================
   GRAVITY SHIFT — four walls, one ball
   A forward-rolling skill run inside a square tunnel. Gravity rotates a
   quarter turn at a time; the camera rolls with it so the active wall always
   sits under the ball. Built on the shared Arcade gameplay shell.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

const audio = window.ArcadeAudio;
const touch = window.ArcadeTouch;
const game = window.ArcadeGame;

/* Tunnel geometry constants ---------------------------------------------- */

const S = 3.4;
const BALL_R = .58;
const WALL_START = 14;
const WALL_END = -344;
const WALL_MID = (WALL_START + WALL_END) / 2;
const WALL_LENGTH = WALL_START - WALL_END;
const MAX_CHARGE = 3;

const gap = (s, z, w = 7) => ({ type: 'gap', s, z, w });
const bar = (s, z, w = 3) => ({ type: 'bar', s, z, w });

const LEVELS = [
    {
        name: 'Low Orbit',
        sub: 'Tunnel 01 · learn the pull',
        length: 240,
        speed: 7.4,
        wall: 0x22303f,
        fog: 0x060a10,
        trim: '#ffd15c',
        trimLight: '#a67a00',
        hazards: [
            gap(0, 28), bar(1, 48),
            gap(0, 70), gap(3, 70),
            gap(2, 92), bar(1, 92),
            gap(3, 116), gap(2, 116),
            bar(0, 140), bar(3, 140),
            gap(0, 166), bar(1, 166),
            gap(2, 192), gap(3, 192),
            gap(0, 218), bar(2, 218)
        ],
        gates: [56, 128, 200]
    },
    {
        name: 'Switchback',
        sub: 'Tunnel 02 · keep switching',
        length: 280,
        speed: 8.6,
        wall: 0x32283a,
        fog: 0x0b0807,
        trim: '#ff9f6e',
        trimLight: '#b4542a',
        hazards: [
            gap(0, 26), gap(1, 26),
            gap(1, 44), gap(2, 44),
            gap(2, 62), gap(3, 62),
            gap(3, 80), gap(0, 80),
            bar(0, 100), gap(1, 100),
            gap(2, 122),
            gap(3, 142), bar(2, 142),
            gap(0, 164), gap(1, 164),
            bar(3, 186), gap(2, 186),
            gap(0, 208), gap(3, 208),
            bar(1, 232), bar(2, 232)
        ],
        gates: [50, 112, 174, 244]
    },
    {
        name: 'The Core',
        sub: 'Tunnel 03 · no safe wall',
        length: 320,
        speed: 9.8,
        wall: 0x34202c,
        fog: 0x0c060b,
        trim: '#ff5c8a',
        trimLight: '#b02a4e',
        hazards: [
            gap(0, 24), gap(3, 24),
            gap(1, 42), gap(2, 42),
            bar(0, 60), bar(1, 60),
            gap(3, 80),
            gap(2, 98), gap(0, 98),
            bar(1, 118), gap(2, 118),
            gap(0, 138), gap(1, 138),
            bar(2, 158), bar(3, 158),
            gap(1, 180), gap(2, 180),
            bar(0, 202), gap(3, 202),
            gap(0, 224), gap(2, 224),
            bar(1, 248), gap(2, 248),
            gap(3, 270), gap(1, 270),
            bar(0, 292), bar(2, 292)
        ],
        gates: [70, 150, 232, 276]
    }
];

/* Shell ------------------------------------------------------------------- */

const shell = window.ArcadeShell.mount({
    id: 'gravity-shift',
    title: 'Gravity Shift',
    cabinet: '05',
    kicker: 'Four walls, one ball',
    tagline: 'Gravity is a suggestion.',
    description: 'Roll a glowing energy ball through a gravity tunnel. Shift between floor, walls and ceiling to cross gaps, dodge bars and reach the core across three levels.',
    levels: LEVELS.map((level) => ({ name: level.name, sub: level.sub })),
    controls: [
        { label: 'Rotate left', keys: ['A', '←'] },
        { label: 'Rotate right', keys: ['D', '→'] },
        { label: 'Clockwise', keys: ['Space'] },
        { label: 'Pause', keys: ['P', 'Esc'] }
    ],
    accent: '#ffd15c',
    accent2: '#6ef0d0',
    bestKey: 'arcade-best-gravity-shift',
    bestFormat: 'score',
    timeKey: 'arcade-best-time-gravity-shift',
    extraLabel: 'Charge',
    touchHint: 'Use ↺ and ↻ to rotate gravity a quarter turn. The ball always rolls forward.',
    startNote: 'Three tunnels, four surfaces, one button. Shift to the wall with a clean line and touch the checkpoint gates to restore charge.'
});

/* Renderer ---------------------------------------------------------------- */

const renderer = new THREE.WebGLRenderer({
    canvas: shell.canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x060a10, 26, 122);

const camera = new THREE.PerspectiveCamera(58, 1, .1, 420);
camera.position.set(0, 0, 8.5);
camera.up.set(0, 1, 0);

const hemi = new THREE.HemisphereLight(0xdce8ff, 0x1a2330, 1.9);
scene.add(hemi);
const ambient = new THREE.AmbientLight(0xffffff, .38);
scene.add(ambient);
const keyLight = new THREE.DirectionalLight(0xfff4e2, 2);
keyLight.position.set(6, 9, 4);
scene.add(keyLight);
const fillLight = new THREE.PointLight(0x8fb8ff, 18, 48, 2);
fillLight.position.set(0, 4, -18);
scene.add(fillLight);

/* Panel texture ----------------------------------------------------------- */

const makePanelTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    context.fillStyle = '#c7d1dc';
    context.fillRect(0, 0, 256, 256);
    context.strokeStyle = '#6d7989';
    context.lineWidth = 6;
    context.strokeRect(3, 3, 250, 250);
    context.strokeStyle = 'rgba(255, 255, 255, .42)';
    context.lineWidth = 2;
    context.strokeRect(10, 10, 236, 236);
    context.strokeStyle = 'rgba(64, 76, 90, .55)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, 128);
    context.lineTo(256, 128);
    context.moveTo(128, 0);
    context.lineTo(128, 256);
    context.stroke();
    context.fillStyle = '#6f7c8c';
    [[22, 22], [234, 22], [22, 234], [234, 234]].forEach(([x, y]) => {
        context.beginPath();
        context.arc(x, y, 4, 0, Math.PI * 2);
        context.fill();
    });
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 46);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return texture;
};

const panelTexture = makePanelTexture();

/* Materials --------------------------------------------------------------- */

const wallMaterial = new THREE.MeshStandardMaterial({
    map: panelTexture,
    color: 0x1b2836,
    roughness: .82,
    metalness: .18
});

const endWallMaterial = new THREE.MeshStandardMaterial({
    color: 0x05080d,
    roughness: .95,
    metalness: .05
});

const trimMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd15c,
    transparent: true,
    opacity: .7,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const ribMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd15c,
    transparent: true,
    opacity: .22,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const gapMaterial = new THREE.MeshBasicMaterial({ color: 0x04070c });
const gapEdgeMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a5c });
const barMaterial = new THREE.MeshBasicMaterial({ color: 0xff5c8a });
const warningGapMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: .5 });
const warningBarMaterial = new THREE.MeshBasicMaterial({ color: 0xff5c8a, transparent: true, opacity: .5 });

const coreOuterMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd15c,
    transparent: true,
    opacity: .9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const coreInnerMaterial = new THREE.MeshBasicMaterial({
    color: 0x6ef0d0,
    transparent: true,
    opacity: .7,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const coreSparkMaterial = new THREE.MeshBasicMaterial({ color: 0xfff4d2 });

const ballMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a2408,
    roughness: .3,
    metalness: .4,
    emissive: 0xffb430,
    emissiveIntensity: .78
});
const ballRingMaterial = new THREE.MeshBasicMaterial({
    color: 0x6ef0d0,
    transparent: true,
    opacity: .5,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const shieldMaterial = new THREE.MeshBasicMaterial({
    color: 0x6ef0d0,
    transparent: true,
    opacity: .55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const shardMaterial = new THREE.MeshBasicMaterial({
    color: 0xff8a5c,
    transparent: true,
    opacity: .9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

/* Glow sprite texture ----------------------------------------------------- */

const glowCanvas = document.createElement('canvas');
glowCanvas.width = 64;
glowCanvas.height = 64;
const glowContext = glowCanvas.getContext('2d');
const glowGradient = glowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
glowGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
glowGradient.addColorStop(.25, 'rgba(255, 219, 140, .9)');
glowGradient.addColorStop(.55, 'rgba(255, 177, 60, .4)');
glowGradient.addColorStop(1, 'rgba(255, 150, 40, 0)');
glowContext.fillStyle = glowGradient;
glowContext.fillRect(0, 0, 64, 64);
const glowTexture = new THREE.CanvasTexture(glowCanvas);
glowTexture.colorSpace = THREE.SRGBColorSpace;

/* Tunnel ------------------------------------------------------------------ */

const tunnel = new THREE.Group();
scene.add(tunnel);

const wallGeometry = new THREE.PlaneGeometry(2 * S, WALL_LENGTH);
const walls = [
    { x: 0, y: -S, z: WALL_MID, rx: -Math.PI / 2, ry: 0 },
    { x: 0, y: S, z: WALL_MID, rx: Math.PI / 2, ry: 0 },
    { x: -S, y: 0, z: WALL_MID, rx: 0, ry: Math.PI / 2 },
    { x: S, y: 0, z: WALL_MID, rx: 0, ry: -Math.PI / 2 }
];
walls.forEach((wall) => {
    const mesh = new THREE.Mesh(wallGeometry, wallMaterial);
    mesh.position.set(wall.x, wall.y, wall.z);
    mesh.rotation.set(wall.rx, wall.ry, 0);
    tunnel.add(mesh);
});

const endWallGeometry = new THREE.PlaneGeometry(2 * S, 2 * S);
const endWall = new THREE.Mesh(endWallGeometry, endWallMaterial);
endWall.position.z = -LEVELS[0].length - 1.6;
tunnel.add(endWall);

const trimGeometry = new THREE.BoxGeometry(.06, .06, WALL_LENGTH);
[
    [S, S], [S, -S], [-S, S], [-S, -S]
].forEach(([x, y]) => {
    const trim = new THREE.Mesh(trimGeometry, trimMaterial);
    trim.position.set(x, y, WALL_MID);
    tunnel.add(trim);
});

const ribGeometry = new THREE.BoxGeometry(1, 1, 1);
const RIB_STEP = 8;
const ribPositions = [];
for (let z = WALL_START - 2; z > WALL_END; z -= RIB_STEP) ribPositions.push(z);
const ribMesh = new THREE.InstancedMesh(ribGeometry, ribMaterial, ribPositions.length * 4);
ribMesh.frustumCulled = false;
const ribDummy = new THREE.Object3D();
let ribIndex = 0;
ribPositions.forEach((z) => {
    const frames = [
        { x: 0, y: S - .06, sx: 2 * S, sy: .09, sz: .16 },
        { x: 0, y: -S + .06, sx: 2 * S, sy: .09, sz: .16 },
        { x: S - .06, y: 0, sx: .09, sy: 2 * S, sz: .16 },
        { x: -S + .06, y: 0, sx: .09, sy: 2 * S, sz: .16 }
    ];
    frames.forEach((frame) => {
        ribDummy.position.set(frame.x, frame.y, z);
        ribDummy.scale.set(frame.sx, frame.sy, frame.sz);
        ribDummy.rotation.set(0, 0, 0);
        ribDummy.updateMatrix();
        ribMesh.setMatrixAt(ribIndex, ribDummy.matrix);
        ribIndex += 1;
    });
});
ribMesh.instanceMatrix.needsUpdate = true;
tunnel.add(ribMesh);

/* Hazard pools ------------------------------------------------------------ */

const SURFACES = [
    { x: 0, y: -1, rot: 0 },
    { x: 1, y: 0, rot: Math.PI / 2 },
    { x: 0, y: 1, rot: Math.PI },
    { x: -1, y: 0, rot: -Math.PI / 2 }
];

const gapPlaneGeometry = new THREE.BoxGeometry(2 * S - .14, .035, 1);
const gapEdgeGeometry = new THREE.BoxGeometry(2 * S - .14, .1, .14);
const gapRailGeometry = new THREE.BoxGeometry(.12, .12, 1);
const warningGeometry = new THREE.BoxGeometry(2 * S * .8, .02, .44);
const barGeometry = new THREE.BoxGeometry(2 * S * .72, .18, .26);
const barPostGeometry = new THREE.BoxGeometry(.12, .5, .26);
const BAR_SPAN = 2 * S * .72;

const GAP_POOL = 20;
const BAR_POOL = 12;

const gapPool = [];
for (let index = 0; index < GAP_POOL; index += 1) {
    const group = new THREE.Group();
    const plane = new THREE.Mesh(gapPlaneGeometry, gapMaterial);
    plane.position.y = 0;
    group.add(plane);
    const edgeA = new THREE.Mesh(gapEdgeGeometry, gapEdgeMaterial);
    const edgeB = new THREE.Mesh(gapEdgeGeometry, gapEdgeMaterial);
    const railA = new THREE.Mesh(gapRailGeometry, gapEdgeMaterial);
    const railB = new THREE.Mesh(gapRailGeometry, gapEdgeMaterial);
    railA.position.x = -(S - .08);
    railB.position.x = S - .08;
    group.add(edgeA, edgeB, railA, railB);
    const warning = new THREE.Mesh(warningGeometry, warningGapMaterial);
    group.add(warning);
    group.visible = false;
    tunnel.add(group);
    gapPool.push({ kind: 'gap', group, plane, edgeA, edgeB, railA, railB, warning });
}

const barPool = [];
for (let index = 0; index < BAR_POOL; index += 1) {
    const group = new THREE.Group();
    const beam = new THREE.Mesh(barGeometry, barMaterial);
    beam.position.y = .36;
    group.add(beam);
    const postA = new THREE.Mesh(barPostGeometry, barMaterial);
    const postB = new THREE.Mesh(barPostGeometry, barMaterial);
    postA.position.set(-(BAR_SPAN / 2 - .07), .25, 0);
    postB.position.set(BAR_SPAN / 2 - .07, .25, 0);
    group.add(postA, postB);
    const warning = new THREE.Mesh(warningGeometry, warningBarMaterial);
    group.add(warning);
    group.visible = false;
    tunnel.add(group);
    barPool.push({ kind: 'bar', group, beam, postA, postB, warning });
}

/* Checkpoint gates -------------------------------------------------------- */

const gateBarHorizontal = new THREE.BoxGeometry(2 * S - .3, .075, .3);
const gateBarVertical = new THREE.BoxGeometry(.075, 2 * S - .3, .3);
const GATE_POOL = 6;
const gates = [];

for (let index = 0; index < GATE_POOL; index += 1) {
    const material = new THREE.MeshBasicMaterial({
        color: 0x6ef0d0,
        transparent: true,
        opacity: .38
    });
    const group = new THREE.Group();
    [
        { geometry: gateBarHorizontal, x: 0, y: S - .12 },
        { geometry: gateBarHorizontal, x: 0, y: -S + .12 },
        { geometry: gateBarVertical, x: -S + .12, y: 0 },
        { geometry: gateBarVertical, x: S - .12, y: 0 }
    ].forEach((part) => {
        const mesh = new THREE.Mesh(part.geometry, material);
        mesh.position.set(part.x, part.y, 0);
        group.add(mesh);
    });
    group.visible = false;
    tunnel.add(group);
    gates.push({ group, material, z: 0, used: true, active: false, pulse: 0 });
}

/* Core -------------------------------------------------------------------- */

const core = new THREE.Group();
const coreOuter = new THREE.Mesh(new THREE.TorusGeometry(1.55, .07, 10, 56), coreOuterMaterial);
core.add(coreOuter);
const coreInner = new THREE.Mesh(new THREE.TorusGeometry(2.05, .028, 8, 64), coreInnerMaterial);
core.add(coreInner);
const coreSpark = new THREE.Mesh(new THREE.SphereGeometry(.62, 22, 16), coreSparkMaterial);
core.add(coreSpark);
const coreHalo = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 40),
    new THREE.MeshBasicMaterial({
        color: 0xffd15c,
        transparent: true,
        opacity: .07,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    })
);
coreHalo.position.z = -0.06;
core.add(coreHalo);
const coreLight = new THREE.PointLight(0xffd15c, 42, 28, 2);
core.add(coreLight);
core.position.z = -LEVELS[0].length;
tunnel.add(core);

const coreFrameMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd15c,
    transparent: true,
    opacity: .5,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const coreFrame = new THREE.Group();
[
    { x: 0, y: S - .1, w: 2 * S, h: .08 },
    { x: 0, y: -S + .1, w: 2 * S, h: .08 },
    { x: -S + .1, y: 0, w: .08, h: 2 * S },
    { x: S - .1, y: 0, w: .08, h: 2 * S }
].forEach((part) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(part.w, part.h, .16), coreFrameMaterial);
    mesh.position.set(part.x, part.y, 0);
    coreFrame.add(mesh);
});
coreFrame.position.z = -LEVELS[0].length - 1.5;
tunnel.add(coreFrame);

/* Ball -------------------------------------------------------------------- */

const ball = new THREE.Group();
const ballCore = new THREE.Group();
const ballSphere = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 28, 20), ballMaterial);
ballCore.add(ballSphere);
const ballEquator = new THREE.Mesh(new THREE.TorusGeometry(BALL_R + .045, .028, 8, 40), ballRingMaterial);
ballEquator.rotation.x = Math.PI / 2;
ballCore.add(ballEquator);
const ballMeridian = new THREE.Mesh(new THREE.TorusGeometry(BALL_R + .045, .02, 8, 40), ballRingMaterial);
ballMeridian.rotation.y = Math.PI / 2;
ballCore.add(ballMeridian);
ball.add(ballCore);

const ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffd15c,
    transparent: true,
    opacity: .55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
}));
ballGlow.scale.set(2.2, 2.2, 1);
ball.add(ballGlow);

const ballHighlight = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffffff,
    transparent: true,
    opacity: .6,
    blending: THREE.AdditiveBlending,
    depthWrite: false
}));
ballHighlight.scale.set(.66, .66, 1);
ballHighlight.position.set(-.28, .34, .44);
ball.add(ballHighlight);

const ballShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: 0x000000,
        transparent: true,
        opacity: .42,
        depthWrite: false
    })
);
ballShadow.scale.setScalar(1.9);
scene.add(ballShadow);

const shield = new THREE.Mesh(new THREE.TorusGeometry(.82, .025, 6, 42), shieldMaterial);
shield.visible = false;
ball.add(shield);

const ballLight = new THREE.PointLight(0xffd15c, 22, 11, 2);
ball.add(ballLight);
ball.position.set(0, -(S - BALL_R), 0);
scene.add(ball);

/* Impact shards ----------------------------------------------------------- */

const SHARD_POOL = 14;
const shards = [];
for (let index = 0; index < SHARD_POOL; index += 1) {
    const mesh = new THREE.Mesh(new THREE.TetrahedronGeometry(.1, 0), shardMaterial);
    mesh.visible = false;
    scene.add(mesh);
    shards.push({ mesh, active: false, life: 0, maxLife: 1, vel: new THREE.Vector3(), spin: new THREE.Vector3(), base: 1 });
}

/* Custom HUD -------------------------------------------------------------- */

const meta = document.createElement('div');
meta.className = 'gv-meta';
meta.innerHTML = `
    <span class="gv-meta__label">Core</span>
    <span class="gv-progress" aria-hidden="true"><span class="gv-progress__fill"></span></span>
    <span class="gv-pct">0%</span>`;
shell.root.appendChild(meta);
const progressFill = meta.querySelector('.gv-progress__fill');
const progressPct = meta.querySelector('.gv-pct');

const flash = document.createElement('div');
flash.className = 'gv-flash';
flash.setAttribute('aria-hidden', 'true');
shell.root.appendChild(flash);

const turn = document.createElement('div');
turn.className = 'gv-turn';
turn.setAttribute('aria-hidden', 'true');
shell.root.appendChild(turn);

/* Runtime ----------------------------------------------------------------- */

let mode = 'attract';
let levelIndex = 0;
let level = LEVELS[0];
let hazards = [];
let activeGates = [];
let surface = 0;
let gravityAngle = -Math.PI / 2;
let renderAngle = -Math.PI / 2;
let distance = 0;
let previousDistance = 0;
let scoreFloat = 0;
let lastScore = -1;
let lastClock = -1;
let charge = MAX_CHARGE;
let runTime = 0;
let elapsed = 0;
let lastTime = performance.now();
let shiftTimer = 0;
let invulnerable = 0;
let recoverTimer = 0;
let recoverLethal = false;
let clearTimer = 0;
let shake = 0;
let cameraReady = false;
let progressLast = -1;
let introTimer = 0;

const cameraBase = new THREE.Vector3();
const rollAxis = new THREE.Vector3();
const rollQuaternion = new THREE.Quaternion();
const planeNormal = new THREE.Vector3(0, 0, 1);
const shadowNormal = new THREE.Vector3();
const tumbleAxis = new THREE.Vector3(1, 0, .3).normalize();

/* Helpers ----------------------------------------------------------------- */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const rand = (min, max) => min + Math.random() * (max - min);
const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));
const themeIsLight = () => document.documentElement.getAttribute('data-theme') === 'light';
const pad = (value) => String(value).padStart(2, '0');

const setScore = (value) => {
    scoreFloat = Math.max(0, value);
    const rounded = Math.round(scoreFloat);
    if (rounded === lastScore) return;
    lastScore = rounded;
    shell.hud.score(rounded);
};

const updateClock = () => {
    const whole = Math.floor(runTime);
    if (whole === lastClock) return;
    lastClock = whole;
    shell.hud.time(game.formatClock(whole));
};

const updateCharge = () => {
    shell.hud.extra(`${charge} / ${MAX_CHARGE}`);
};

const updateProgress = (force = false) => {
    const progress = clamp(distance / level.length, 0, 1);
    if (!force && Math.abs(progress - progressLast) < .002) return;
    progressLast = progress;
    progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
    progressPct.textContent = `${Math.min(100, Math.round(progress * 100))}%`;
};

const applyTheme = () => {
    const light = themeIsLight();
    wallMaterial.color.set(light ? 0xc9d5e2 : level.wall);
    wallMaterial.roughness = light ? .94 : .82;
    wallMaterial.metalness = light ? .04 : .18;
    endWallMaterial.color.set(light ? 0xb6c3d2 : 0x05080d);
    scene.fog.color.set(light ? 0xe7edf4 : level.fog);
    scene.fog.near = light ? 34 : 26;
    scene.fog.far = light ? 150 : 122;
    ambient.intensity = light ? .62 : .38;
    hemi.groundColor.set(light ? 0x93a1b2 : 0x1a2330);
    hemi.intensity = light ? 2.5 : 1.9;
    const trim = light ? level.trimLight : level.trim;
    trimMaterial.color.set(trim);
    ribMaterial.color.set(trim);
    trimMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    ribMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    trimMaterial.opacity = light ? .85 : .7;
    ribMaterial.opacity = light ? .6 : .22;
    trimMaterial.needsUpdate = true;
    ribMaterial.needsUpdate = true;
    warningGapMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    warningBarMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    warningGapMaterial.opacity = light ? .75 : .5;
    warningBarMaterial.opacity = light ? .75 : .5;
    warningGapMaterial.needsUpdate = true;
    warningBarMaterial.needsUpdate = true;
    keyLight.intensity = light ? 2.4 : 2;
    fillLight.intensity = light ? 10 : 18;
};

/* Level layout ------------------------------------------------------------ */

const placeOnSurface = (group, surfaceIndex, z, offset) => {
    const frame = SURFACES[surfaceIndex];
    group.position.set(frame.x * (S - offset), frame.y * (S - offset), -z);
    group.rotation.z = frame.rot;
};

const buildLevel = (index) => {
    levelIndex = index;
    level = LEVELS[index];
    shell.root.dataset.level = String(index + 1);
    shell.hud.level(`${pad(index + 1)} / 03`);

    gapPool.forEach((item) => { item.group.visible = false; });
    barPool.forEach((item) => { item.group.visible = false; });

    let gapIndex = 0;
    let barIndex = 0;
    hazards = level.hazards.map((definition) => {
        if (definition.type === 'gap') {
            const item = gapPool[gapIndex];
            gapIndex += 1;
            item.plane.scale.z = definition.w;
            item.edgeA.position.set(0, .07, definition.w / 2);
            item.edgeB.position.set(0, .07, -definition.w / 2);
            item.railA.scale.z = definition.w;
            item.railB.scale.z = definition.w;
            item.warning.position.set(0, .045, definition.w / 2 + 4.6);
            item.group.visible = true;
            placeOnSurface(item.group, definition.s, definition.z, .015);
            item.definition = definition;
            item.leading = definition.z - definition.w / 2;
            return item;
        }
        const item = barPool[barIndex];
        barIndex += 1;
        item.warning.position.set(0, .1, 4.2);
        item.group.visible = true;
        placeOnSurface(item.group, definition.s, definition.z, .4);
        item.definition = definition;
        item.leading = definition.z - definition.w / 2;
        return item;
    });

    gates.forEach((gate) => {
        gate.group.visible = false;
        gate.used = true;
        gate.active = false;
        gate.pulse = 0;
    });
    activeGates = level.gates.map((z, index) => {
        const gate = gates[index];
        gate.group.visible = true;
        gate.group.position.z = -z;
        gate.group.scale.setScalar(1);
        gate.z = z;
        gate.used = false;
        gate.active = false;
        gate.pulse = 0;
        gate.material.color.set(0x6ef0d0);
        gate.material.opacity = .38;
        return gate;
    });

    core.position.z = -level.length - .2;
    endWall.position.z = -level.length - 1.6;
    coreFrame.position.z = -level.length - 1.6;
    core.scale.setScalar(1);

    distance = 0;
    previousDistance = 0;
    checkpointDistance = 0;
    surface = 0;
    gravityAngle = -Math.PI / 2;
    renderAngle = gravityAngle;
    shiftTimer = 0;
    invulnerable = 0;
    recoverTimer = 0;
    clearTimer = 0;
    shake = 0;
    ball.visible = true;
    ball.scale.setScalar(1);
    ball.position.set(0, -(S - BALL_R), 0);
    ballCore.quaternion.identity();
    shield.visible = false;
    updateProgress(true);
    applyTheme();
};

/* Run lifecycle ----------------------------------------------------------- */

const startBanner = () => {
    shell.banner({
        kicker: `Tunnel ${pad(levelIndex + 1)} · ${level.speed.toFixed(1)} u/s`,
        title: level.name,
        sub: level.sub
    }, 1500);
};

const respawn = () => {
    distance = Math.max(0, checkpointDistance);
    previousDistance = distance;
    surface = 0;
    gravityAngle = -Math.PI / 2;
    renderAngle = gravityAngle;
    shiftTimer = 0;
    invulnerable = 1.1;
    ball.visible = true;
    ball.scale.setScalar(1);
    ball.position.set(0, -(S - BALL_R), -distance);
    shield.visible = true;
    mode = 'playing';
    introTimer = .45;
    updateProgress(true);
};

let checkpointDistance = 0;

const loadRun = () => {
    scoreFloat = 0;
    lastScore = -1;
    charge = MAX_CHARGE;
    runTime = 0;
    lastClock = -1;
    checkpointDistance = 0;
    elapsed = 0;
    introTimer = 1.5;
    mode = 'playing';
    shell.hud.score(0);
    shell.hud.time(game.formatClock(0));
    updateCharge();
    buildLevel(0);
    cameraReady = false;
    updateCamera(0, true);
    startBanner();
    audio.start();
};

const finishRun = (victory) => {
    if (mode === 'ended') return;
    mode = 'ended';
    ball.visible = victory;
    const levelText = `${pad(levelIndex + 1)} / 03`;
    if (victory) {
        audio.win();
        shell.finish({
            score: Math.round(scoreFloat),
            time: Math.max(1, Math.round(runTime)),
            level: levelText,
            extra: `${charge} / ${MAX_CHARGE}`,
            extraLabel: 'Charge',
            kicker: 'All three tunnels crossed',
            title: 'You reached the core.',
            sub: `Three tunnels in ${game.formatClock(Math.round(runTime))} with ${charge} charge left. The ball is still rolling — try a cleaner line.`
        });
    } else {
        audio.lose();
        shell.finish({
            score: Math.round(scoreFloat),
            level: levelText,
            extra: `0 / ${MAX_CHARGE}`,
            extraLabel: 'Charge',
            kicker: `${level.name} · charge spent`,
            title: 'Gravity won.',
            sub: 'Read one obstacle ahead and keep a shift in reserve. Checkpoint gates restore one charge — do not skip them.'
        });
    }
};

const reachCore = () => {
    if (mode !== 'playing') return;
    mode = 'clear';
    clearTimer = 2.2;
    const bonus = 1000 + charge * 250;
    setScore(scoreFloat + bonus);
    audio.power();
    game.vibrate([12, 40, 12]);
    const last = levelIndex >= LEVELS.length - 1;
    shell.banner({
        kicker: `Tunnel ${pad(levelIndex + 1)} clear · +${bonus.toLocaleString('en-US')}`,
        title: last ? 'The core is open.' : 'Core reached.',
        sub: last ? 'Three tunnels, one clean line.' : `Charge ${charge} / ${MAX_CHARGE} carried into the next tunnel.`
    }, 1900);
};

/* Damage and checkpoints -------------------------------------------------- */

const hit = () => {
    if (mode !== 'playing' || invulnerable > 0) return;
    charge -= 1;
    recoverLethal = charge <= 0;
    mode = 'recover';
    recoverTimer = .9;
    shake = .8;
    setScore(scoreFloat - 140);
    updateCharge();
    flash.classList.remove('is-hit');
    void flash.offsetWidth;
    flash.classList.add('is-hit');
    audio.hit();
    game.vibrate(32);
    burst(new THREE.Vector3(ball.position.x, ball.position.y, ball.position.z), 10);
    shell.event(recoverLethal ? 'Charge spent · run over' : `Charge lost · ${charge} / ${MAX_CHARGE} left`);
};

const activateGate = (gate) => {
    gate.used = true;
    gate.active = true;
    gate.pulse = 1;
    gate.material.color.set(0xffd15c);
    gate.material.opacity = .85;
    checkpointDistance = gate.z;
    setScore(scoreFloat + 250);
    const repaired = charge < MAX_CHARGE;
    charge = Math.min(MAX_CHARGE, charge + 1);
    updateCharge();
    audio.checkpoint();
    game.vibrate([8, 20, 8]);
    if (repaired) {
        shell.event('Checkpoint · one charge restored');
    } else {
        shell.event('Checkpoint · charge already full');
    }
};

/* Effects ----------------------------------------------------------------- */

const burst = (position, count = 10) => {
    let spawned = 0;
    shards.forEach((shard) => {
        if (shard.active || spawned >= count) return;
        shard.active = true;
        shard.life = rand(.4, .7);
        shard.maxLife = shard.life;
        shard.base = rand(.7, 1.5);
        shard.vel.set(rand(-1, 1) * 5.5, rand(-1, 1) * 5.5, rand(-1, 1) * 4);
        shard.spin.set(rand(-8, 8), rand(-8, 8), rand(-8, 8));
        shard.mesh.position.copy(position);
        shard.mesh.scale.setScalar(shard.base);
        shard.mesh.visible = true;
        spawned += 1;
    });
};

const showTurn = () => {
    turn.classList.remove('is-live');
    void turn.offsetWidth;
    turn.classList.add('is-live');
};

/* Input ------------------------------------------------------------------- */

const attemptShift = (direction) => {
    if (mode !== 'playing' || shiftTimer > 0 || shell.isPaused()) return;
    gravityAngle += direction * Math.PI / 2;
    surface = (surface + direction + 4) % 4;
    shiftTimer = .26;
    audio.shift();
    showTurn();
};

document.addEventListener('keydown', (event) => {
    const target = event.target;
    if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;
    const code = event.code || '';
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(code) && mode === 'playing') {
        event.preventDefault();
    }
    if (event.repeat) return;
    if (mode !== 'playing') return;
    if (code === 'KeyA' || code === 'ArrowLeft') attemptShift(-1);
    else if (code === 'KeyD' || code === 'ArrowRight' || code === 'Space') attemptShift(1);
});

if (touch && shell.touchHost) {
    touch.shiftPad(shell.touchHost, {
        label: 'Rotate gravity',
        leftText: '↺',
        rightText: '↻',
        onShift: (direction) => attemptShift(direction === 'left' ? -1 : 1)
    });
}

/* Camera ------------------------------------------------------------------ */

const updateCamera = (dt, instant = false) => {
    const portrait = camera.aspect < .85;
    const back = portrait ? 8.4 : 7.8;
    const dirX = Math.cos(renderAngle);
    const dirY = Math.sin(renderAngle);
    const targetX = dirX * .9 + (shake > 0 ? rand(-1, 1) * shake * .18 : 0);
    const targetY = dirY * .9 + (shake > 0 ? rand(-1, 1) * shake * .14 : 0);
    cameraBase.set(targetX, targetY, -distance + back);
    if (instant || !cameraReady) {
        camera.position.copy(cameraBase);
        cameraReady = true;
    } else {
        camera.position.x = damp(camera.position.x, cameraBase.x, 9, dt);
        camera.position.y = damp(camera.position.y, cameraBase.y, 9, dt);
        camera.position.z = damp(camera.position.z, cameraBase.z, 12, dt);
    }
    camera.up.set(-dirX, -dirY, 0);
    camera.lookAt(dirX * .4, dirY * .4, -distance - 14);
};

/* World update ------------------------------------------------------------ */

const updateBall = (dt) => {
    const dirX = Math.cos(renderAngle);
    const dirY = Math.sin(renderAngle);
    const radius = S - BALL_R - .01;
    ball.position.set(dirX * radius, dirY * radius, -distance);
    ballShadow.position.set(dirX * (S - .04), dirY * (S - .04), -distance);
    shadowNormal.set(-dirX, -dirY, 0);
    ballShadow.quaternion.setFromUnitVectors(planeNormal, shadowNormal);
    ballShadow.visible = ball.visible;

    if (mode === 'playing') {
        rollAxis.set(Math.sin(renderAngle), -Math.cos(renderAngle), 0);
        rollQuaternion.setFromAxisAngle(rollAxis, level.speed * dt / BALL_R);
        ballCore.quaternion.premultiply(rollQuaternion);
    } else if (mode === 'attract' || mode === 'ended') {
        ballCore.rotateY(dt * .6);
        ballCore.rotateX(dt * .2);
    }

    const pulse = 1 + Math.sin(elapsed * 3.4) * .05;
    ballGlow.scale.set(2.1 * pulse, 2.1 * pulse, 1);
    ballLight.intensity = (themeIsLight() ? 14 : 22) * pulse;
    shield.visible = invulnerable > 0 && mode === 'playing';
    if (shield.visible) {
        shield.quaternion.copy(camera.quaternion);
        shield.rotateZ(elapsed * 1.4);
        shieldMaterial.opacity = .35 + Math.sin(elapsed * 12) * .18;
    }
};

const updateShards = (dt) => {
    shards.forEach((shard) => {
        if (!shard.active) return;
        shard.life -= dt;
        if (shard.life <= 0) {
            shard.active = false;
            shard.mesh.visible = false;
            return;
        }
        shard.mesh.position.addScaledVector(shard.vel, dt);
        shard.vel.multiplyScalar(Math.max(0, 1 - dt * 2));
        shard.mesh.rotation.x += shard.spin.x * dt;
        shard.mesh.rotation.y += shard.spin.y * dt;
        shard.mesh.rotation.z += shard.spin.z * dt;
        const fade = shard.life / shard.maxLife;
        shard.mesh.scale.setScalar(shard.base * fade);
    });
};

const updateGates = (dt) => {
    gates.forEach((gate) => {
        if (!gate.group.visible) return;
        if (gate.pulse > 0) {
            gate.pulse = Math.max(0, gate.pulse - dt * 1.6);
            const scale = 1 + Math.sin((1 - gate.pulse) * Math.PI) * .05;
            gate.group.scale.setScalar(scale);
            gate.material.opacity = .45 + gate.pulse * .45;
        } else {
            gate.material.opacity = .34 + Math.sin(elapsed * 2.2 + gate.z) * .07;
        }
    });
};

const updateCore = (dt) => {
    coreOuter.rotation.z += dt * .55;
    coreInner.rotation.z -= dt * .9;
    coreSpark.scale.setScalar(1 + Math.sin(elapsed * 2.6) * .05);
    coreLight.intensity = 38 + Math.sin(elapsed * 3) * 8;
    coreHalo.material.opacity = .06 + Math.sin(elapsed * 1.8) * .02;
    if (mode === 'clear') {
        const grow = 1 + Math.sin(Math.min(1, (2.2 - clearTimer) / 2.2) * Math.PI) * .12;
        core.scale.setScalar(grow);
    }
};

const checkCrossings = () => {
    for (let index = 0; index < hazards.length; index += 1) {
        const hazard = hazards[index];
        if (hazard.definition.s !== surface) continue;
        if (previousDistance < hazard.leading && distance >= hazard.leading) {
            hit();
            return;
        }
    }
    for (let index = 0; index < activeGates.length; index += 1) {
        const gate = activeGates[index];
        if (gate.used) continue;
        if (previousDistance < gate.z && distance >= gate.z) activateGate(gate);
    }
    if (distance >= level.length) reachCore();
};

const update = (dt) => {
    updateShards(dt);
    updateGates(dt);
    updateCore(dt);
    invulnerable = Math.max(0, invulnerable - dt);
    shiftTimer = Math.max(0, shiftTimer - dt);
    shake = Math.max(0, shake - dt * 2.6);
    if (mode === 'playing') renderAngle = damp(renderAngle, gravityAngle, 13, dt);

    if (mode === 'playing') {
        runTime += dt;
        if (introTimer > 0) {
            introTimer = Math.max(0, introTimer - dt);
            distance += level.speed * .12 * dt;
            updateClock();
            updateBall(dt);
            updateProgress();
            flagWarnings();
        } else {
            distance += level.speed * dt;
            updateClock();
            setScore(scoreFloat + dt * (30 + levelIndex * 8));
            updateProgress();
            updateBall(dt);
            checkCrossings();
            if (mode === 'playing') previousDistance = distance;
            flagWarnings();
        }
    } else if (mode === 'recover') {
        recoverTimer -= dt;
        const shrink = Math.max(0, recoverTimer / .9);
        ball.scale.setScalar(shrink);
        ballCore.quaternion.multiply(rollQuaternion.setFromAxisAngle(tumbleAxis, dt * 8));
        if (recoverTimer <= 0) {
            ball.visible = false;
            if (recoverLethal) finishRun(false);
            else respawn();
        }
    } else if (mode === 'clear') {
        clearTimer -= dt;
        updateBall(dt);
        if (clearTimer <= 0) {
            if (levelIndex >= LEVELS.length - 1) {
                finishRun(true);
            } else {
                buildLevel(levelIndex + 1);
                mode = 'playing';
                introTimer = 1.4;
                startBanner();
                audio.start();
                updateCharge();
            }
        }
    } else if (mode === 'dying') {
        updateBall(dt);
    } else {
        updateBall(dt);
    }

    updateCamera(dt);
};

let warningTick = 0;
const flagWarnings = () => {
    warningTick += 1;
    if (warningTick % 4 !== 0) return;
    const pulse = .35 + (Math.sin(elapsed * 5) + 1) * .22;
    warningGapMaterial.opacity = themeIsLight() ? .55 + pulse * .3 : pulse * .8;
    warningBarMaterial.opacity = themeIsLight() ? .55 + pulse * .3 : pulse * .8;
};

/* Loop -------------------------------------------------------------------- */

const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = camera.aspect < .85 ? 68 : 58;
    camera.updateProjectionMatrix();
    if (!cameraReady) updateCamera(0, true);
};

const loop = (now) => {
    const dt = Math.min(.04, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!shell.isPaused()) {
        elapsed += dt;
        update(dt);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
};

/* Theme sync -------------------------------------------------------------- */

if (typeof MutationObserver === 'function') {
    new MutationObserver(() => applyTheme())
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/* Boot -------------------------------------------------------------------- */

buildLevel(0);
shell.hud.best(shell.best());
updateCharge();
resize();
window.addEventListener('resize', resize);
shell.onRun(() => loadRun());
shell.ready();
requestAnimationFrame(loop);

/* QA hook (temporary) ----------------------------------------------------- */

window.__gravity = {
    snapshot: () => ({
        mode,
        level: levelIndex + 1,
        distance: +distance.toFixed(2),
        surface,
        angle: +gravityAngle.toFixed(3),
        charge,
        score: Math.round(scoreFloat),
        time: +runTime.toFixed(1),
        hazards: hazards.length,
        gates: activeGates.map((gate) => ({ z: gate.z, used: gate.used })),
        ball: ball.position.toArray().map((value) => +value.toFixed(2)),
        cameraUp: camera.up.toArray().map((value) => +value.toFixed(2)),
        ballScreen: (() => {
            const projected = ball.position.clone().project(camera);
            return { x: Math.round((projected.x + 1) / 2 * innerWidth), y: Math.round((1 - projected.y) / 2 * innerHeight) };
        })()
    }),
    setDistance: (value) => {
        distance = Math.max(0, Number(value) || 0);
        previousDistance = distance;
    },
    skip: (value) => {
        distance = Math.max(0, distance + (Number(value) || 0));
        previousDistance = distance;
    },
    setCharge: (value) => {
        charge = Math.max(0, Math.min(MAX_CHARGE, Number(value) || 0));
        updateCharge();
    },
    setSurface: (value) => {
        surface = ((Number(value) || 0) + 4) % 4;
        gravityAngle = -Math.PI / 2 + surface * Math.PI / 2;
        renderAngle = gravityAngle;
        updateCamera(0, true);
    },
    shift: (direction = 1) => attemptShift(direction),
    hit: () => {
        invulnerable = 0;
        hit();
    },
    tick: (dt = .05) => {
        const step = Math.min(.05, Math.max(0, Number(dt) || 0));
        elapsed += step;
        update(step);
        renderer.render(scene, camera);
    },
    core: () => {
        distance = level.length - .05;
        previousDistance = distance;
        update(.05);
    }
};

window.addEventListener('pagehide', () => {
    renderer.dispose();
    [wallGeometry, endWallGeometry, trimGeometry, ribGeometry, gapPlaneGeometry, gapEdgeGeometry,
        warningGeometry, barGeometry, gateBarHorizontal, gateBarVertical, coreOuter.geometry,
        coreInner.geometry, coreSpark.geometry, coreHalo.geometry, ballSphere.geometry,
        ballEquator.geometry, ballMeridian.geometry, shield.geometry].forEach((item) => {
        if (item && item.isBufferGeometry) item.dispose();
    });
    shards.forEach((shard) => shard.mesh.geometry.dispose());
    [panelTexture, glowTexture].forEach((texture) => texture.dispose());
    ballGlow.material.dispose();
    ballHighlight.material.dispose();
    ballShadow.material.dispose();
    ballShadow.geometry.dispose();
    [wallMaterial, endWallMaterial, trimMaterial, ribMaterial, gapMaterial, gapEdgeMaterial,
        barMaterial, warningGapMaterial, warningBarMaterial, coreOuterMaterial, coreInnerMaterial,
        coreSparkMaterial, coreFrameMaterial, ballMaterial, ballRingMaterial, shieldMaterial,
        shardMaterial, coreHalo.material].forEach((material) => material.dispose());
    gates.forEach((gate) => gate.material.dispose());
    meta.remove();
    flash.remove();
    turn.remove();
});
