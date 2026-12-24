/* ==========================================================================
   ASTEROID ESCAPE — deep-field survival
   A flat-plane dodge run with pooled rocks, pooled energy cells and pooled
   impact shards. Three sectors, three hull plates, one clear line through
   the field. Built on the shared Arcade gameplay shell.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

const audio = window.ArcadeAudio;
const touch = window.ArcadeTouch;
const game = window.ArcadeGame;

const LEVELS = [
    { name: 'Debris Belt', sub: 'Sector 01 · light field', time: 40, spawn: 1.15, speed: 1 },
    { name: 'Ember Field', sub: 'Sector 02 · dense field', time: 40, spawn: 1.5, speed: 1.14 },
    { name: 'The Crucible', sub: 'Sector 03 · no mercy', time: 40, spawn: 1.95, speed: 1.28 }
];

const MAX_HULL = 3;
const MAX_ENERGY = 4;
const ROCK_POOL = 44;
const CELL_POOL = 3;
const SHARD_POOL = 24;
const ROCK_LIMIT = 200;

const shell = window.ArcadeShell.mount({
    id: 'asteroid-escape',
    title: 'Asteroid Escape',
    cabinet: '04',
    kicker: 'Deep-field survival',
    tagline: 'The field does not stop.',
    description: 'Pilot a ship through a growing asteroid field. Collect cosmic energy, graze the rocks for bonus points and survive three escalating sectors with three hull plates.',
    levels: LEVELS.map((level) => ({ name: level.name, sub: level.sub })),
    controls: [
        { label: 'Move', keys: ['WASD', 'Arrows'] },
        { label: 'Pause', keys: ['P', 'Esc'] }
    ],
    accent: '#ff8a5c',
    accent2: '#8fb8ff',
    bestKey: 'arcade-best-asteroid-escape',
    bestFormat: 'score',
    extraLabel: 'Hull',
    touchHint: 'Use the stick or drag anywhere in the field to fly. Energy cells refill the hull meter.',
    startNote: 'Three sectors, three hull plates. Energy cells repair a plate when the meter is full — and every field break repairs one more.'
});

/* Renderer and scene ------------------------------------------------------ */

const renderer = new THREE.WebGLRenderer({
    canvas: shell.canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x04060d, 46, 130);
const camera = new THREE.PerspectiveCamera(56, 1, .1, 220);
camera.position.set(0, -1.8, 21);

const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x080914, 1.5);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xfff3e8, 2.2);
keyLight.position.set(7, 11, 15);
scene.add(keyLight);
const rimLight = new THREE.PointLight(0xff8a5c, 34, 26, 2);
rimLight.position.set(-10, -2, 5);
scene.add(rimLight);

/* Shared materials -------------------------------------------------------- */

const mat = {
    rockA: new THREE.MeshStandardMaterial({ color: 0x8b8797, roughness: .96, metalness: .04, flatShading: true, emissive: 0x14131b, emissiveIntensity: .3 }),
    rockB: new THREE.MeshStandardMaterial({ color: 0xa88f7a, roughness: 1, metalness: .02, flatShading: true, emissive: 0x1a120c, emissiveIntensity: .3 }),
    rockC: new THREE.MeshStandardMaterial({ color: 0x6b7a91, roughness: .92, metalness: .08, flatShading: true, emissive: 0x101722, emissiveIntensity: .3 }),
    hull: new THREE.MeshStandardMaterial({ color: 0xeef3ff, roughness: .3, metalness: .42 }),
    wing: new THREE.MeshStandardMaterial({ color: 0xff8a5c, roughness: .38, metalness: .3, emissive: 0x3a1004, emissiveIntensity: .7 }),
    canopy: new THREE.MeshStandardMaterial({ color: 0x0d2733, roughness: .12, metalness: .5, emissive: 0x1b7a8c, emissiveIntensity: .9 }),
    engine: new THREE.MeshStandardMaterial({ color: 0x15171f, roughness: .4, metalness: .7 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xffe2b8, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }),
    cell: new THREE.MeshStandardMaterial({ color: 0xe4f3ff, roughness: .2, metalness: .2, emissive: 0x5cb8ff, emissiveIntensity: 1.7 }),
    cellRing: new THREE.MeshBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: .72, blending: THREE.AdditiveBlending, depthWrite: false }),
    planet: new THREE.MeshStandardMaterial({ color: 0x2c3f6b, roughness: 1, metalness: 0, flatShading: true, emissive: 0x0a1226, emissiveIntensity: .6 }),
    planetRing: new THREE.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: .3, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
    moon: new THREE.MeshStandardMaterial({ color: 0x8d8fa2, roughness: 1, flatShading: true }),
    star: new THREE.PointsMaterial({ color: 0xdfe9ff, size: .14, sizeAttenuation: true, transparent: true, opacity: .9, depthWrite: false }),
    shard: new THREE.MeshBasicMaterial({ color: 0xffb27a, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })
};

/* Shared geometry --------------------------------------------------------- */

const geo = {
    rocks: [
        new THREE.IcosahedronGeometry(1, 0),
        new THREE.DodecahedronGeometry(1, 0),
        new THREE.IcosahedronGeometry(1, 1)
    ],
    shipHull: new THREE.ConeGeometry(.42, 1.7, 6),
    shipWing: new THREE.BoxGeometry(1.08, .08, .42),
    shipCanopy: new THREE.SphereGeometry(.21, 12, 8),
    shipEngine: new THREE.CylinderGeometry(.16, .23, .5, 8),
    flame: new THREE.ConeGeometry(.17, .55, 8),
    cell: new THREE.OctahedronGeometry(.34, 0),
    cellRing: new THREE.TorusGeometry(.58, .034, 6, 26),
    shard: new THREE.TetrahedronGeometry(.14, 0),
    planet: new THREE.SphereGeometry(5.6, 26, 18),
    planetRing: new THREE.RingGeometry(7.2, 9.4, 48),
    moon: new THREE.SphereGeometry(1.1, 12, 9)
};

/* Ship -------------------------------------------------------------------- */

const ship = new THREE.Group();
const hullMesh = new THREE.Mesh(geo.shipHull, mat.hull);
hullMesh.position.y = .08;
ship.add(hullMesh);

const wingLeft = new THREE.Mesh(geo.shipWing, mat.wing);
wingLeft.position.set(-.5, -.34, 0);
wingLeft.rotation.z = .2;
ship.add(wingLeft);

const wingRight = new THREE.Mesh(geo.shipWing, mat.wing);
wingRight.position.set(.5, -.34, 0);
wingRight.rotation.z = -.2;
ship.add(wingRight);

const canopy = new THREE.Mesh(geo.shipCanopy, mat.canopy);
canopy.position.set(0, .2, .24);
canopy.scale.set(1, 1.45, .8);
ship.add(canopy);

const engineMesh = new THREE.Mesh(geo.shipEngine, mat.engine);
engineMesh.position.y = -.86;
ship.add(engineMesh);

const flame = new THREE.Mesh(geo.flame, mat.flame);
flame.rotation.z = Math.PI;
flame.position.y = -1.18;
ship.add(flame);

const glowCanvas = document.createElement('canvas');
glowCanvas.width = 64;
glowCanvas.height = 64;
const glowContext = glowCanvas.getContext('2d');
const glowGradient = glowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
glowGradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
glowGradient.addColorStop(.22, 'rgba(255, 216, 168, .95)');
glowGradient.addColorStop(.52, 'rgba(255, 138, 92, .48)');
glowGradient.addColorStop(1, 'rgba(255, 100, 60, 0)');
glowContext.fillStyle = glowGradient;
glowContext.fillRect(0, 0, 64, 64);
const glowTexture = new THREE.CanvasTexture(glowCanvas);
glowTexture.colorSpace = THREE.SRGBColorSpace;
const engineGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffb27a,
    transparent: true,
    opacity: .85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
}));
engineGlow.scale.set(1.7, 1.7, 1);
engineGlow.position.set(0, -1.3, 0);
ship.add(engineGlow);

const shipLight = new THREE.PointLight(0xff9a6a, 12, 10, 2);
shipLight.position.set(0, -.2, 1.4);
ship.add(shipLight);
ship.position.set(0, -5.4, 0);
ship.scale.setScalar(1.12);
scene.add(ship);

/* Backdrop ---------------------------------------------------------------- */

const starCount = 620;
const starPositions = new Float32Array(starCount * 3);
for (let index = 0; index < starCount; index += 1) {
    starPositions[index * 3] = (Math.random() - .5) * 76;
    starPositions[index * 3 + 1] = (Math.random() - .5) * 58;
    starPositions[index * 3 + 2] = -8 - Math.random() * 48;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, mat.star);
scene.add(stars);

const planetGroup = new THREE.Group();
const planet = new THREE.Mesh(geo.planet, mat.planet);
planetGroup.add(planet);
const planetRing = new THREE.Mesh(geo.planetRing, mat.planetRing);
planetRing.rotation.x = 1.18;
planetRing.rotation.z = -.28;
planetGroup.add(planetRing);
planetGroup.position.set(-21, 13, -48);
scene.add(planetGroup);

const moon = new THREE.Mesh(geo.moon, mat.moon);
moon.position.set(14, 15, -34);
scene.add(moon);

/* Pools ------------------------------------------------------------------- */

const rocks = [];
for (let index = 0; index < ROCK_POOL; index += 1) {
    const mesh = new THREE.Mesh(geo.rocks[index % geo.rocks.length], mat.rockA);
    mesh.visible = false;
    scene.add(mesh);
    rocks.push({
        mesh,
        active: false,
        radius: 1,
        speed: 0,
        vx: 0,
        vy: 0,
        prevY: 0,
        counted: true,
        spawnT: 0,
        spin: new THREE.Vector3()
    });
}

const cells = [];
for (let index = 0; index < CELL_POOL; index += 1) {
    const group = new THREE.Group();
    const orb = new THREE.Mesh(geo.cell, mat.cell);
    group.add(orb);
    const ring = new THREE.Mesh(geo.cellRing, mat.cellRing);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
    group.visible = false;
    scene.add(group);
    cells.push({ group, orb, ring, active: false, x: 0, y: 0, z: 0, vy: 0, spin: 0 });
}

const shards = [];
for (let index = 0; index < SHARD_POOL; index += 1) {
    const mesh = new THREE.Mesh(geo.shard, mat.shard);
    mesh.visible = false;
    scene.add(mesh);
    shards.push({ mesh, active: false, life: 0, maxLife: 1, baseScale: 1, vel: new THREE.Vector3() });
}

if (rocks.length + cells.length + shards.length > ROCK_LIMIT) {
    console.warn('Asteroid Escape pool is above the object budget.');
}

/* Custom UI --------------------------------------------------------------- */

const energyBar = document.createElement('div');
energyBar.className = 'ae-energy';
energyBar.innerHTML = `
    <span class="ae-energy__label">Energy</span>
    <span class="ae-energy__pips">${'<span class="ae-pip"></span>'.repeat(MAX_ENERGY)}</span>`;
shell.root.appendChild(energyBar);
const pips = [...energyBar.querySelectorAll('.ae-pip')];

const grazeLine = document.createElement('p');
grazeLine.className = 'ae-graze';
grazeLine.setAttribute('aria-live', 'polite');
shell.root.appendChild(grazeLine);

const hitFlash = document.createElement('div');
hitFlash.className = 'ae-flash';
hitFlash.setAttribute('aria-hidden', 'true');
shell.root.appendChild(hitFlash);

/* Runtime ----------------------------------------------------------------- */

let mode = 'attract';
let sector = 0;
let scoreFloat = 0;
let lastScore = -1;
let lastClock = -1;
let timeLeft = LEVELS[0].time;
let runTime = 0;
let hull = MAX_HULL;
let energy = 0;
let repairGlow = 0;
let invulnerable = 0;
let shake = 0;
let spawnTimer = 1.4;
let cellTimer = 2.4;
let clearTimer = 0;
let deathTimer = 0;
let elapsed = 0;
let lastTime = performance.now();
let frameRequest = 0;
let halfWidth = 9;
let cameraReady = false;
let drag = { active: false, id: null, originX: 0, originY: 0, x: 0, y: 0 };
const velocity = new THREE.Vector2();
const playerPos = new THREE.Vector2(0, -5.4);
const lookTarget = new THREE.Vector3();
const cameraBase = new THREE.Vector3();
const inputKeys = new Set();

/* Helpers ----------------------------------------------------------------- */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const rand = (min, max) => min + Math.random() * (max - min);
const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));
const themeIsLight = () => document.documentElement.getAttribute('data-theme') === 'light';

const setScore = (value) => {
    scoreFloat = Math.max(0, value);
    const rounded = Math.round(scoreFloat);
    if (rounded === lastScore) return;
    lastScore = rounded;
    shell.hud.score(rounded);
};

const updateHull = () => {
    shell.hud.extra(`${Math.max(0, hull)} / ${MAX_HULL}`);
};

const updateEnergy = () => {
    pips.forEach((pip, index) => {
        pip.classList.toggle('is-full', index < energy);
        pip.classList.toggle('is-repair', repairGlow > 0);
    });
};

const setClock = () => {
    const whole = Math.ceil(Math.max(0, timeLeft));
    if (whole === lastClock) return;
    lastClock = whole;
    shell.hud.time(game.formatClock(whole));
};

const applyTheme = () => {
    const light = themeIsLight();
    scene.fog.color.set(light ? 0xdfe8f4 : 0x04060d);
    mat.star.color.set(light ? 0x3d5b7a : 0xdfe9ff);
    mat.star.opacity = light ? .42 : .9;
    mat.planet.color.set(light ? 0x4a5f8c : 0x2c3f6b);
    mat.planet.emissiveIntensity = light ? .3 : .6;
    mat.planetRing.opacity = light ? .2 : .3;
    mat.moon.color.set(light ? 0x6d7890 : 0x8d8fa2);
    mat.hull.color.set(light ? 0x233849 : 0xeef3ff);
    mat.hull.metalness = light ? .5 : .42;
    hemi.intensity = light ? 2.2 : 1.5;
    keyLight.intensity = light ? 2.5 : 2.2;
    rimLight.intensity = light ? 20 : 34;
};

/* Sector flow ------------------------------------------------------------- */

const buildSector = (index) => {
    sector = index;
    shell.root.dataset.sector = String(index + 1);
    timeLeft = LEVELS[index].time;
    lastClock = -1;
    setClock();
    shell.hud.level(`${String(index + 1).padStart(2, '0')} / 03`);
    spawnTimer = .6;
    cellTimer = 2.2;
    applyTheme();
};

const clearField = () => {
    rocks.forEach((rock) => {
        rock.active = false;
        rock.mesh.visible = false;
    });
    cells.forEach((cell) => {
        cell.active = false;
        cell.group.visible = false;
    });
};

const startSectorBanner = () => {
    shell.banner({
        kicker: `Sector ${String(sector + 1).padStart(2, '0')} · ${LEVELS[sector].time} seconds`,
        title: LEVELS[sector].name,
        sub: LEVELS[sector].sub
    }, 1900);
};

const loadRun = () => {
    clearField();
    sector = 0;
    scoreFloat = 0;
    lastScore = -1;
    hull = MAX_HULL;
    energy = 0;
    repairGlow = 0;
    runTime = 0;
    invulnerable = 1.2;
    shake = 0;
    mode = 'playing';
    playerPos.set(0, -5.4);
    velocity.set(0, 0);
    ship.visible = true;
    ship.position.set(0, -5.4, 0);
    ship.rotation.set(0, 0, 0);
    shell.hud.score(0);
    updateHull();
    updateEnergy();
    buildSector(0);
    prefillField(4);
    camera.position.set(0, -1.8, camera.aspect < .85 ? 26 : 21);
    cameraReady = false;
    startSectorBanner();
    audio.start();
};

const finishRun = (victory) => {
    if (mode === 'ended') return;
    mode = 'ended';
    inputKeys.clear();
    drag.active = false;
    const levelText = `${String(sector + 1).padStart(2, '0')} / 03`;
    if (victory) {
        audio.win();
        shell.finish({
            score: Math.round(scoreFloat),
            time: Math.max(1, Math.round(runTime)),
            level: levelText,
            extra: `${hull} / ${MAX_HULL}`,
            extraLabel: 'Hull',
            kicker: 'All three sectors crossed',
            title: 'You broke orbit.',
            sub: `You came through the Crucible with ${hull} of ${MAX_HULL} hull plates. The field keeps growing — the next run starts faster.`
        });
    } else {
        audio.lose();
        shell.finish({
            score: Math.round(scoreFloat),
            level: levelText,
            extra: `0 / ${MAX_HULL}`,
            extraLabel: 'Hull',
            kicker: `${LEVELS[sector].name} · hull breach`,
            title: 'The field won.',
            sub: 'Three plates, one clean line. Keep wider arcs, watch the edges and graze the small rocks for the bonus.'
        });
    }
};

const completeSector = () => {
    if (mode !== 'playing') return;
    mode = 'clear';
    clearTimer = 2.1;
    clearField();
    const repaired = hull < MAX_HULL;
    hull = Math.min(MAX_HULL, hull + 1);
    repairGlow = 1.1;
    updateHull();
    updateEnergy();
    const bonus = 1000 + hull * 200;
    setScore(scoreFloat + bonus);
    audio.power();
    game.vibrate([10, 40, 10]);
    shell.banner({
        kicker: `Sector ${String(sector + 1).padStart(2, '0')} clear · +${bonus.toLocaleString('en-US')}`,
        title: 'Field crossed.',
        sub: repaired ? 'One hull plate rebuilt at the break.' : 'Hull already at full strength.'
    }, 1900);
};

/* Spawning ---------------------------------------------------------------- */

const spawnRock = (decorative = false) => {
    const rock = rocks.find((item) => !item.active);
    if (!rock) return null;
    const radius = decorative ? rand(.55, 1.45) : .34 + Math.pow(Math.random(), 1.55) * 1;
    const look = Math.floor(Math.random() * 3);
    rock.active = true;
    rock.counted = decorative;
    rock.radius = radius;
    rock.spawnT = 0;
    rock.vx = rand(-1, 1) * (decorative ? .3 : 1.5);
    rock.vy = -((decorative ? rand(3.4, 5.4) : rand(7.6, 11.8) + (1 - radius) * 2.8) * (decorative ? 1 : LEVELS[sector].speed));
    rock.mesh.geometry = geo.rocks[look];
    rock.mesh.material = look === 0 ? mat.rockA : look === 1 ? mat.rockB : mat.rockC;
    rock.mesh.position.set(
        rand(-1, 1) * (halfWidth + 1),
        decorative ? rand(4, 9) : rand(16.5, 19.5),
        rand(-3.4, 3.4)
    );
    rock.mesh.rotation.set(rand(0, 6.28), rand(0, 6.28), rand(0, 6.28));
    rock.mesh.scale.setScalar(radius * .2);
    rock.mesh.visible = true;
    rock.prevY = rock.mesh.position.y;
    rock.spin.set(rand(-1.8, 1.8), rand(-1.8, 1.8), rand(-1.8, 1.8));
    return rock;
};

const spawnCell = () => {
    const cell = cells.find((item) => !item.active);
    if (!cell) return null;
    cell.active = true;
    cell.x = rand(-(halfWidth - 1.1), halfWidth - 1.1);
    cell.y = 16.5;
    cell.z = rand(-1.2, 1.2);
    cell.vy = -5.8;
    cell.spin = rand(0, 6.28);
    cell.group.position.set(cell.x, cell.y, cell.z);
    cell.group.visible = true;
    return cell;
};

const prefillField = (count) => {
    for (let index = 0; index < count; index += 1) {
        const rock = spawnRock(false);
        if (!rock) return;
        rock.mesh.position.y = rand(2, 15);
        rock.prevY = rock.mesh.position.y;
        rock.vy *= .82;
    }
};

const retireRock = (rock) => {
    rock.active = false;
    rock.mesh.visible = false;
};

const retireCell = (cell) => {
    cell.active = false;
    cell.group.visible = false;
};

/* Effects ----------------------------------------------------------------- */

const burst = (position, count = 10, power = 1) => {
    let spawned = 0;
    shards.forEach((shard) => {
        if (shard.active || spawned >= count) return;
        shard.active = true;
        shard.life = rand(.45, .75);
        shard.maxLife = shard.life;
        shard.baseScale = rand(.7, 1.5);
        shard.vel.set(rand(-1, 1) * 6 * power, rand(-1, 1) * 6 * power, rand(-1, 1) * 4 * power);
        shard.mesh.position.copy(position);
        shard.mesh.scale.setScalar(shard.baseScale);
        shard.mesh.visible = true;
        spawned += 1;
    });
};

const showFlash = () => {
    hitFlash.classList.remove('is-hit');
    void hitFlash.offsetWidth;
    hitFlash.classList.add('is-hit');
};

const showGraze = (points) => {
    grazeLine.textContent = `GRAZE +${points}`;
    grazeLine.classList.remove('is-live');
    void grazeLine.offsetWidth;
    grazeLine.classList.add('is-live');
    audio.bounce();
};

/* Damage and pickups ------------------------------------------------------ */

const hitByRock = (rock) => {
    if (invulnerable > 0 || mode !== 'playing') return;
    retireRock(rock);
    burst(rock.mesh.position, 9, .9);
    hull -= 1;
    invulnerable = 1.8;
    shake = .55;
    setScore(scoreFloat - 120);
    updateHull();
    showFlash();
    audio.hit();
    game.vibrate(35);
    if (hull <= 0) {
        mode = 'dying';
        deathTimer = .9;
        ship.visible = false;
        burst(new THREE.Vector3(playerPos.x, playerPos.y, 0), 18, 1.5);
        shell.event('Hull breach · run over');
    } else {
        shell.event(`Hull hit · ${hull} plate${hull === 1 ? '' : 's'} left`);
    }
};

const collectCell = (cell) => {
    retireCell(cell);
    energy = Math.min(MAX_ENERGY, energy + 1);
    setScore(scoreFloat + 300);
    audio.pickup();
    if (energy >= MAX_ENERGY && hull < MAX_HULL) {
        hull += 1;
        energy = 0;
        repairGlow = 1.1;
        updateHull();
        audio.power();
        game.vibrate([8, 24, 8]);
        burst(new THREE.Vector3(playerPos.x, playerPos.y, 0), 8, 1.1);
        shell.event('Energy full · hull plate repaired');
    } else {
        shell.event(`Energy cell · ${energy} / ${MAX_ENERGY}`);
    }
    updateEnergy();
};

/* Input ------------------------------------------------------------------- */

document.addEventListener('keydown', (event) => {
    const code = event.code || '';
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code) && mode === 'playing') {
        event.preventDefault();
    }
    inputKeys.add(code);
});
document.addEventListener('keyup', (event) => {
    inputKeys.delete(event.code || '');
});
window.addEventListener('blur', () => inputKeys.clear());

const stick = touch.joystick(shell.touchHost, { label: 'Move ship' });
const canvasElement = shell.canvas;

const capture = (element, pointerId) => {
    try {
        element.setPointerCapture?.(pointerId);
    } catch (error) {
        /* Synthetic pointers may reject capture. */
    }
};

canvasElement.addEventListener('pointerdown', (event) => {
    if (mode !== 'playing') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    drag.active = true;
    drag.id = event.pointerId;
    drag.originX = event.clientX;
    drag.originY = event.clientY;
    drag.x = 0;
    drag.y = 0;
    capture(canvasElement, event.pointerId);
});

canvasElement.addEventListener('pointermove', (event) => {
    if (!drag.active || event.pointerId !== drag.id) return;
    const dx = (event.clientX - drag.originX) / 52;
    const dy = (event.clientY - drag.originY) / 52;
    const length = Math.hypot(dx, dy);
    const scale = length > 1 ? 1 / length : 1;
    drag.x = dx * scale;
    drag.y = -dy * scale;
    event.preventDefault();
});

const releaseDrag = (event) => {
    if (event && event.pointerId !== drag.id) return;
    drag.active = false;
    drag.id = null;
    drag.x = 0;
    drag.y = 0;
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
    canvasElement.addEventListener(type, releaseDrag);
});

const inputVector = () => {
    let x = 0;
    let y = 0;
    if (inputKeys.has('KeyA') || inputKeys.has('ArrowLeft')) x -= 1;
    if (inputKeys.has('KeyD') || inputKeys.has('ArrowRight')) x += 1;
    if (inputKeys.has('KeyW') || inputKeys.has('ArrowUp')) y += 1;
    if (inputKeys.has('KeyS') || inputKeys.has('ArrowDown')) y -= 1;
    if (!x && !y) {
        if (drag.active) {
            x = drag.x;
            y = drag.y;
        } else {
            x = stick.vector.x;
            y = stick.vector.y;
        }
    }
    const length = Math.hypot(x, y);
    if (length > 1) {
        x /= length;
        y /= length;
    }
    return { x, y };
};

/* World updates ----------------------------------------------------------- */

const updateBackdrop = (dt) => {
    const positions = starGeometry.attributes.position.array;
    for (let index = 0; index < starCount; index += 1) {
        const offset = index * 3 + 1;
        positions[offset] -= dt * (1.8 + (index % 7) * .18);
        if (positions[offset] < -29) positions[offset] += 58;
    }
    starGeometry.attributes.position.needsUpdate = true;
    planetGroup.rotation.y += dt * .025;
    planetRing.rotation.z += dt * .012;
    moon.rotation.y += dt * .05;
};

const updateShip = (dt, input) => {
    const speed = 12.6;
    velocity.x = damp(velocity.x, input.x * speed, 11, dt);
    velocity.y = damp(velocity.y, input.y * speed, 11, dt);
    playerPos.x = clamp(playerPos.x + velocity.x * dt, -halfWidth + .6, halfWidth - .6);
    playerPos.y = clamp(playerPos.y + velocity.y * dt, -7.6, 6.8);

    ship.position.set(playerPos.x, playerPos.y, Math.sin(elapsed * 2.1) * .06);
    ship.rotation.z = damp(ship.rotation.z, -velocity.x * .032, 8, dt);
    ship.rotation.x = damp(ship.rotation.x, velocity.y * .014, 8, dt);
    ship.visible = invulnerable <= 0 || Math.floor(elapsed * 10) % 2 === 0;
    const thrust = Math.min(1, Math.hypot(velocity.x, velocity.y) / speed);
    flame.scale.set(1 + thrust * .2, .7 + thrust * .95 + Math.sin(elapsed * 42) * .07, 1);
    flame.material.opacity = .55 + thrust * .3;
    engineGlow.scale.setScalar(1.35 + thrust * .8 + Math.sin(elapsed * 30) * .05);
    engineGlow.material.opacity = .55 + thrust * .35;
    shipLight.intensity = 10 + thrust * 6;
};

const updateRocks = (dt) => {
    rocks.forEach((rock) => {
        if (!rock.active) return;
        rock.spawnT += dt;
        const grow = Math.min(1, rock.spawnT / .3);
        rock.mesh.scale.setScalar(rock.radius * Math.max(.15, grow));
        const previousY = rock.mesh.position.y;
        rock.mesh.position.x += rock.vx * dt;
        rock.mesh.position.y += rock.vy * dt;
        rock.mesh.rotation.x += rock.spin.x * dt;
        rock.mesh.rotation.y += rock.spin.y * dt;
        rock.mesh.rotation.z += rock.spin.z * dt;

        if (rock.mesh.position.y < -14) {
            retireRock(rock);
            return;
        }

        if (mode === 'playing' && !rock.counted) {
            const dx = rock.mesh.position.x - playerPos.x;
            const dy = rock.mesh.position.y - playerPos.y;
            const dz = rock.mesh.position.z * .72;
            const reach = rock.radius * .82 + .42;
            if (invulnerable <= 0 && dx * dx + dy * dy + dz * dz < reach * reach) {
                hitByRock(rock);
                return;
            }
            if (previousY > playerPos.y && rock.mesh.position.y <= playerPos.y) {
                const planar = Math.hypot(dx, rock.mesh.position.z * .72);
                if (planar < rock.radius + 1.7) {
                    rock.counted = true;
                    setScore(scoreFloat + (rock.radius < .62 ? 65 : 45));
                    showGraze(rock.radius < .62 ? 65 : 45);
                }
            }
        }
    });
};

const updateCells = (dt) => {
    cells.forEach((cell) => {
        if (!cell.active) return;
        cell.y += cell.vy * dt;
        cell.group.position.set(cell.x, cell.y, cell.z);
        cell.group.rotation.y += dt * 1.8;
        cell.ring.rotation.z += dt * 2.6;
        cell.group.scale.setScalar(1 + Math.sin(elapsed * 3 + cell.spin) * .06);

        if (cell.y < -13) {
            retireCell(cell);
            return;
        }

        if (mode === 'playing') {
            const dx = cell.x - playerPos.x;
            const dy = cell.y - playerPos.y;
            const dz = cell.z * .8;
            if (dx * dx + dy * dy + dz * dz < 2.1) collectCell(cell);
        }
    });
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
        shard.vel.multiplyScalar(Math.max(0, 1 - dt * 1.6));
        shard.mesh.rotation.x += dt * 7;
        shard.mesh.rotation.y += dt * 5;
        const fade = shard.life / shard.maxLife;
        shard.mesh.scale.setScalar(shard.baseScale * fade);
    });
};

const updateCamera = (dt, instant = false) => {
    const portrait = camera.aspect < .85;
    const baseZ = portrait ? 26.5 : 21;
    cameraBase.set(playerPos.x * .16, -1.8 + playerPos.y * .1, baseZ);
    const shakeX = shake > 0 ? rand(-1, 1) * shake * 1.5 : 0;
    const shakeY = shake > 0 ? rand(-1, 1) * shake * 1.1 : 0;
    if (instant || !cameraReady) {
        camera.position.set(cameraBase.x, cameraBase.y, cameraBase.z);
        cameraReady = true;
    } else {
        camera.position.x = damp(camera.position.x, cameraBase.x + shakeX, 5, dt);
        camera.position.y = damp(camera.position.y, cameraBase.y + shakeY, 5, dt);
        camera.position.z = damp(camera.position.z, cameraBase.z, 5, dt);
    }
    lookTarget.set(playerPos.x * .07, playerPos.y * .06 - .5, 0);
    camera.lookAt(lookTarget);
};

/* Main update ------------------------------------------------------------- */

const updateAttract = (dt) => {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
        spawnRock(true);
        spawnTimer = rand(.8, 1.6);
    }
    playerPos.x = Math.sin(elapsed * .45) * 1.7;
    playerPos.y = -5.35 + Math.sin(elapsed * .9) * .22;
    ship.position.set(playerPos.x, playerPos.y, 0);
    ship.rotation.z = Math.sin(elapsed * .6) * .09;
    ship.rotation.x = Math.sin(elapsed * .8) * .03;
    flame.scale.set(1, .72 + Math.sin(elapsed * 36) * .07, 1);
    flame.material.opacity = .55;
};

const update = (dt) => {
    updateBackdrop(dt);
    updateShards(dt);
    invulnerable = Math.max(0, invulnerable - dt);
    shake = Math.max(0, shake - dt * 2.4);
    if (repairGlow > 0) {
        repairGlow = Math.max(0, repairGlow - dt);
        if (repairGlow === 0) updateEnergy();
    }

    if (mode === 'attract') {
        updateAttract(dt);
        updateRocks(dt);
        updateCamera(dt);
        return;
    }

    if (mode === 'playing') {
        timeLeft -= dt;
        runTime += dt;
        setClock();
        setScore(scoreFloat + dt * (18 + sector * 4));
        updateShip(dt, inputVector());
        updateRocks(dt);
        updateCells(dt);
        updateCamera(dt);

        if (mode !== 'playing') return;

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
            spawnRock(false);
            const rate = LEVELS[sector].spawn;
            spawnTimer = rand(.8, 1.2) / rate;
        }
        cellTimer -= dt;
        if (cellTimer <= 0) {
            spawnCell();
            cellTimer = rand(5.4, 7.4);
        }

        if (timeLeft <= 0) {
            timeLeft = 0;
            setClock();
            completeSector();
        }
        return;
    }

    if (mode === 'clear') {
        clearTimer -= dt;
        updateCells(dt);
        updateCamera(dt);
        if (clearTimer <= 0) {
            if (sector >= LEVELS.length - 1) {
                finishRun(true);
            } else {
                buildSector(sector + 1);
                prefillField(3);
                mode = 'playing';
                updateHull();
                updateEnergy();
                startSectorBanner();
                audio.start();
            }
        }
        return;
    }

    if (mode === 'dying') {
        deathTimer -= dt;
        updateRocks(dt);
        updateCells(dt);
        updateCamera(dt);
        if (deathTimer <= 0) finishRun(false);
        return;
    }

    updateRocks(dt);
    updateCells(dt);
    updateCamera(dt);
};

/* Loop -------------------------------------------------------------------- */

const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = camera.aspect < .85 ? 62 : 56;
    camera.updateProjectionMatrix();
    const distance = camera.aspect < .85 ? 26.5 : 21;
    const visibleWidth = 2 * distance * Math.tan((camera.fov * Math.PI / 180) / 2) * camera.aspect;
    halfWidth = clamp(visibleWidth / 2 - 1.2, 7.4, 12.5);
    ship.scale.setScalar(camera.aspect < .85 ? 1.3 : 1.12);
    if (!cameraReady) updateCamera(0, true);
};

const stopLoop = () => {
    if (!frameRequest) return;
    window.cancelAnimationFrame(frameRequest);
    frameRequest = 0;
};

const scheduleLoop = () => {
    if (frameRequest || document.hidden || shell.isPaused()) return;
    frameRequest = window.requestAnimationFrame(loop);
};

const loop = (now) => {
    frameRequest = 0;
    if (document.hidden || shell.isPaused()) return;
    const dt = Math.min(.04, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;
    update(dt);
    renderer.render(scene, camera);
    scheduleLoop();
};

/* Theme sync -------------------------------------------------------------- */

if (typeof MutationObserver === 'function') {
    new MutationObserver(() => applyTheme())
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/* Boot -------------------------------------------------------------------- */

applyTheme();
buildSector(0);
shell.hud.best(shell.best());
updateHull();
updateEnergy();
resize();
window.addEventListener('resize', resize);
shell.onRun(() => loadRun());
shell.onPause(stopLoop);
shell.onResume(() => {
    lastTime = performance.now();
    scheduleLoop();
});
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopLoop();
        return;
    }
    lastTime = performance.now();
    scheduleLoop();
});
shell.ready();
scheduleLoop();
window.addEventListener('pagehide', stopLoop, { once: true });

window.addEventListener('pagehide', () => {
    renderer.dispose();
    Object.values(geo).forEach((item) => {
        if (Array.isArray(item)) item.forEach((geometry) => geometry.dispose());
        else item.dispose();
    });
    Object.values(mat).forEach((material) => material.dispose());
    starGeometry.dispose();
    glowTexture.dispose();
    engineGlow.material.dispose();
    energyBar.remove();
    grazeLine.remove();
    hitFlash.remove();
});
