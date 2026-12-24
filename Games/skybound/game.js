/* ==========================================================================
   SKYBOUND — a three-island 3D platformer
   Procedural low-poly islands, double jump, checkpoints, crystals and a
   countdown. Built on the shared Arcade gameplay shell.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

const audio = window.ArcadeAudio;
const touch = window.ArcadeTouch;
const game = window.ArcadeGame;

const LEVELS = [
    {
        name: 'Cloudstep Landing',
        sub: 'Islands, crystals, first jumps',
        time: 90,
        platforms: [
            { x: 0, y: 0, z: 0, w: 9, d: 8 },
            { x: 5.4, y: 0, z: -8, w: 4.6, d: 4.6 },
            { x: -.6, y: 1, z: -15, w: 4.2, d: 4.2 },
            { x: -6, y: 1.4, z: -22, w: 4.8, d: 4.8, move: { axis: 'x', range: 2, speed: .7, phase: 0 } },
            { x: -1, y: 2.2, z: -30, w: 4, d: 4 },
            { x: 4.8, y: 2.6, z: -38, w: 4.2, d: 4.2 },
            { x: 1, y: 3.4, z: -46, w: 6, d: 6, checkpoint: true },
            { x: 0, y: 4.4, z: -55, w: 5, d: 5, finish: true }
        ],
        crystals: [
            [5.4, 1.15, -8], [-.6, 2.15, -15], [-1, 3.35, -30], [4.8, 3.75, -38], [1, 4.55, -46]
        ],
        checkpoints: [[1, 4.65, -46]],
        finish: [0, 5.65, -55]
    },
    {
        name: 'Broken Stairway',
        sub: 'Moving stones and longer gaps',
        time: 100,
        platforms: [
            { x: 0, y: 0, z: 0, w: 8, d: 8 },
            { x: 4.2, y: .6, z: -7.5, w: 4.2, d: 4.2, move: { axis: 'z', range: 1.4, speed: .8, phase: 1 } },
            { x: -1.8, y: 1.4, z: -14.5, w: 3.8, d: 3.8 },
            { x: 3.4, y: 2.2, z: -21.5, w: 4, d: 4, move: { axis: 'x', range: 1.8, speed: .7, phase: 2.4 } },
            { x: -2.6, y: 3, z: -28.5, w: 3.6, d: 3.6 },
            { x: 0, y: 3.8, z: -35.5, w: 5.2, d: 5.2, checkpoint: true },
            { x: 5.8, y: 4.6, z: -42.5, w: 3.8, d: 3.8, move: { axis: 'x', range: 2.2, speed: .85, phase: .8 } },
            { x: 1.2, y: 5.4, z: -50, w: 3.8, d: 3.8, checkpoint: true },
            { x: 0, y: 6.4, z: -58, w: 4.6, d: 4.6, finish: true }
        ],
        crystals: [
            [4.2, 1.75, -7.5], [-1.8, 2.55, -14.5], [3.4, 3.35, -21.5], [-2.6, 4.15, -28.5], [5.8, 5.75, -42.5], [1.2, 6.55, -50]
        ],
        checkpoints: [[0, 5.05, -35.5], [1.2, 6.65, -50]],
        finish: [0, 7.65, -58]
    },
    {
        name: 'The High Crown',
        sub: 'The last climb before the sky',
        time: 110,
        platforms: [
            { x: 0, y: 0, z: 0, w: 7.5, d: 7.5 },
            { x: 4.6, y: 1, z: -8, w: 3.6, d: 3.6, move: { axis: 'x', range: 2, speed: .9, phase: .4 } },
            { x: 0, y: 2, z: -15, w: 3.6, d: 3.6 },
            { x: -4.8, y: 3, z: -22, w: 3.4, d: 3.4, move: { axis: 'z', range: 1.6, speed: .8, phase: 2 } },
            { x: 0, y: 4.2, z: -29, w: 3.6, d: 3.6, checkpoint: true },
            { x: 4.8, y: 5.2, z: -36, w: 3.4, d: 3.4, move: { axis: 'x', range: 2.6, speed: .95, phase: 1.2 } },
            { x: 0, y: 6.2, z: -43, w: 5, d: 5, checkpoint: true },
            { x: -4.5, y: 7.4, z: -50, w: 3.4, d: 3.4 },
            { x: 0, y: 8.6, z: -58, w: 4.4, d: 4.4, finish: true }
        ],
        crystals: [
            [4.6, 2.15, -8], [0, 3.15, -15], [-4.8, 4.15, -22], [0, 5.35, -29], [4.8, 6.35, -36], [0, 7.35, -43]
        ],
        checkpoints: [[0, 5.45, -29], [0, 7.45, -43]],
        finish: [0, 9.85, -58]
    }
];

const TOTAL_CRYSTALS = LEVELS.reduce((total, level) => total + level.crystals.length, 0);
const LEVEL_TIME_BONUS = 11;

const shell = window.ArcadeShell.mount({
    id: 'skybound',
    title: 'Skybound',
    cabinet: '02',
    kicker: 'Floating isles',
    tagline: 'Every island is one jump further.',
    description: 'Leap across floating islands, gather sky crystals and reach the finish portal before the clock runs out. Double jump, moving stones and checkpoints keep the climb moving.',
    levels: LEVELS.map((level) => ({ name: level.name, sub: level.sub })),
    controls: [
        { label: 'Move', keys: ['WASD', 'Arrows'] },
        { label: 'Jump', keys: ['Space'] },
        { label: 'Pause', keys: ['P', 'Esc'] }
    ],
    accent: '#7cd6ff',
    accent2: '#ffd166',
    bestKey: 'arcade-best-skybound',
    bestFormat: 'score',
    timeKey: 'arcade-best-time-skybound',
    extraLabel: 'Crystals',
    touchHint: 'Left thumb moves. Right button jumps — press it again in mid-air to double jump.',
    startNote: 'Three islands, one countdown each. Falling returns you to the last checkpoint.'
});

/* Renderer ---------------------------------------------------------------- */

let renderer;
try {
    renderer = new THREE.WebGLRenderer({
        canvas: shell.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
    });
} catch (error) {
    shell.event('WebGL is unavailable in this browser');
    throw error;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(56, 1, .1, 260);

const hemi = new THREE.HemisphereLight(0xf4fbff, 0x5a7a86, 2.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d0, 2.6);
sun.position.set(16, 26, 12);
scene.add(sun);
const rim = new THREE.DirectionalLight(0x78c9ff, .8);
rim.position.set(-14, 8, -18);
scene.add(rim);

/* Shared materials -------------------------------------------------------- */

const mat = {
    grass: new THREE.MeshLambertMaterial({ color: 0x76d6ae, flatShading: true }),
    grassEdge: new THREE.MeshLambertMaterial({ color: 0x4fae8b, flatShading: true }),
    rock: new THREE.MeshLambertMaterial({ color: 0x40566b, flatShading: true }),
    rockDeep: new THREE.MeshLambertMaterial({ color: 0x2c3d4e, flatShading: true }),
    crystal: new THREE.MeshStandardMaterial({ color: 0xbdf6ff, emissive: 0x3cb8e8, emissiveIntensity: 1.1, roughness: .25, metalness: .15, flatShading: true }),
    crystalCore: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    gold: new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb020, emissiveIntensity: .65, roughness: .35, metalness: .2 }),
    portal: new THREE.MeshStandardMaterial({ color: 0xfff1b8, emissive: 0xffc23c, emissiveIntensity: 1.2, roughness: .3 }),
    portalFill: new THREE.MeshBasicMaterial({ color: 0xffe7a3, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false }),
    cloud: new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .78, depthWrite: false, flatShading: true }),
    cloudShade: new THREE.MeshLambertMaterial({ color: 0xdcefff, transparent: true, opacity: .55, depthWrite: false, flatShading: true }),
    shadow: new THREE.MeshBasicMaterial({ color: 0x14313a, transparent: true, opacity: .24, depthWrite: false }),
    spark: new THREE.MeshBasicMaterial({ color: 0xd9fbff }),
    body: new THREE.MeshLambertMaterial({ color: 0xffd166, flatShading: true }),
    bodyDark: new THREE.MeshLambertMaterial({ color: 0xe0a63b, flatShading: true }),
    skin: new THREE.MeshLambertMaterial({ color: 0xf1f8ff, flatShading: true }),
    visor: new THREE.MeshStandardMaterial({ color: 0x183a4c, roughness: .2, metalness: .3 }),
    pack: new THREE.MeshLambertMaterial({ color: 0x3e7fa8, flatShading: true })
};

/* Shared geometry --------------------------------------------------------- */

const geo = {
    crystal: new THREE.OctahedronGeometry(.46, 0),
    crystalCore: new THREE.OctahedronGeometry(.2, 0),
    checkpoint: new THREE.TorusGeometry(.78, .08, 8, 26),
    portal: new THREE.TorusGeometry(1.45, .15, 10, 36),
    portalFill: new THREE.CircleGeometry(1.3, 36),
    cloud: new THREE.SphereGeometry(1, 7, 5),
    shadow: new THREE.CircleGeometry(.55, 18),
    spark: new THREE.OctahedronGeometry(.12, 0),
    head: new THREE.SphereGeometry(.32, 12, 10),
    bodyCapsule: new THREE.CapsuleGeometry(.32, .52, 4, 10),
    visor: new THREE.BoxGeometry(.34, .12, .1),
    packBox: new THREE.BoxGeometry(.28, .38, .2),
    foot: new THREE.BoxGeometry(.2, .14, .28)
};

/* World groups ------------------------------------------------------------ */

const levelGroup = new THREE.Group();
scene.add(levelGroup);
const cloudGroup = new THREE.Group();
scene.add(cloudGroup);
const decorGroup = new THREE.Group();
scene.add(decorGroup);

const clouds = [];
for (let index = 0; index < 10; index += 1) {
    const cluster = new THREE.Group();
    const scale = .8 + Math.random() * .9;
    for (let puffIndex = 0; puffIndex < 3; puffIndex += 1) {
        const puff = new THREE.Mesh(geo.cloud, puffIndex === 1 ? mat.cloud : mat.cloudShade);
        puff.scale.set(scale * (1.7 - puffIndex * .26), scale * .58, scale * (1.1 - puffIndex * .12));
        puff.position.set((puffIndex - 1) * scale * 1.05, puffIndex === 1 ? scale * .22 : 0, (puffIndex - 1) * scale * .3);
        cluster.add(puff);
    }
    const side = index % 2 === 0 ? -1 : 1;
    const baseX = side * (15 + Math.random() * 22);
    const baseY = 3.5 + Math.random() * 15;
    cluster.position.set(baseX, baseY, 12 - Math.random() * 96);
    cluster.userData.baseY = baseY;
    cluster.userData.phase = Math.random() * Math.PI * 2;
    cluster.userData.speed = (side < 0 ? 1 : -1) * (.2 + Math.random() * .32);
    cloudGroup.add(cluster);
    clouds.push(cluster);
}

for (let index = 0; index < 7; index += 1) {
    const rock = new THREE.Mesh(new THREE.ConeGeometry(2 + Math.random() * 3, 6 + Math.random() * 8, 5), mat.rockDeep);
    rock.rotation.y = Math.random() * Math.PI;
    rock.position.set(-32 + Math.random() * 64, -13 - Math.random() * 12, -8 - Math.random() * 74);
    decorGroup.add(rock);
}

/* Player ------------------------------------------------------------------ */

const player = new THREE.Group();
const shadow = new THREE.Mesh(geo.shadow, mat.shadow);
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = .015;
scene.add(shadow);

const bodyMesh = new THREE.Mesh(geo.bodyCapsule, mat.body);
bodyMesh.position.y = .82;
player.add(bodyMesh);
const head = new THREE.Mesh(geo.head, mat.skin);
head.position.y = 1.48;
player.add(head);
const visor = new THREE.Mesh(geo.visor, mat.visor);
visor.position.set(0, 1.5, .27);
player.add(visor);
const pack = new THREE.Mesh(geo.packBox, mat.pack);
pack.position.set(0, .92, -.3);
player.add(pack);
const leftFoot = new THREE.Mesh(geo.foot, mat.bodyDark);
leftFoot.position.set(-.17, .12, .06);
player.add(leftFoot);
const rightFoot = new THREE.Mesh(geo.foot, mat.bodyDark);
rightFoot.position.set(.17, .12, .06);
player.add(rightFoot);
scene.add(player);

/* Sparks ------------------------------------------------------------------ */

const sparkPool = [];
for (let index = 0; index < 14; index += 1) {
    const mesh = new THREE.Mesh(geo.spark, mat.spark);
    mesh.visible = false;
    scene.add(mesh);
    sparkPool.push({ mesh, life: 0, vx: 0, vy: 0, vz: 0 });
}
let sparkCursor = 0;
const spawnSparks = (position) => {
    for (let count = 0; count < 6; count += 1) {
        const spark = sparkPool[sparkCursor % sparkPool.length];
        sparkCursor += 1;
        spark.mesh.position.copy(position);
        spark.mesh.visible = true;
        spark.life = .55;
        spark.vx = (Math.random() - .5) * 5;
        spark.vy = 2 + Math.random() * 4;
        spark.vz = (Math.random() - .5) * 5;
    }
};

/* Runtime state ----------------------------------------------------------- */

let currentIndex = 0;
let level = LEVELS[0];
let platforms = [];
let crystals = [];
let checkpoints = [];
let finish = null;
let playerPos = new THREE.Vector3(0, 0, 2);
let velocity = new THREE.Vector3();
let grounded = false;
let groundPlatform = null;
let jumpsUsed = 0;
let coyote = 0;
let jumpBuffer = 0;
let mode = 'attract';
let timeLeft = LEVELS[0].time;
let score = 0;
let levelCrystals = 0;
let totalCrystals = 0;
let runTime = 0;
let transition = 0;
let elapsed = 0;
let lastTime = performance.now();
let frameRequest = 0;
let cameraReady = false;
let facing = Math.PI;

/* Level construction ------------------------------------------------------ */

const disposePlatforms = () => {
    levelGroup.traverse((object) => {
        if (object.isMesh && object.userData.disposeGeometry && object.geometry) {
            object.geometry.dispose();
        }
    });
    levelGroup.clear();
};

const makePlatform = (data) => {
    const group = new THREE.Group();
    const topGeometry = new THREE.BoxGeometry(data.w, .62, data.d);
    const topMesh = new THREE.Mesh(topGeometry, mat.grass);
    topMesh.position.y = -.31;
    topMesh.userData.disposeGeometry = true;
    group.add(topMesh);

    const lipGeometry = new THREE.BoxGeometry(data.w * .97, .18, data.d * .97);
    const lip = new THREE.Mesh(lipGeometry, mat.grassEdge);
    lip.position.y = -.7;
    lip.userData.disposeGeometry = true;
    group.add(lip);

    const rockGeometry = new THREE.BoxGeometry(data.w * .84, 1.8, data.d * .84);
    const rock = new THREE.Mesh(rockGeometry, mat.rock);
    rock.position.y = -1.64;
    rock.userData.disposeGeometry = true;
    group.add(rock);

    const tipGeometry = new THREE.ConeGeometry(Math.min(data.w, data.d) * .52, 3.8, 5);
    const tip = new THREE.Mesh(tipGeometry, mat.rockDeep);
    tip.position.y = -4.55;
    tip.rotation.z = Math.PI;
    tip.rotation.y = Math.PI / 5;
    tip.userData.disposeGeometry = true;
    group.add(tip);

    group.position.set(data.x, data.y, data.z);
    levelGroup.add(group);

    return {
        group,
        data,
        baseX: data.x,
        baseY: data.y,
        baseZ: data.z,
        x: data.x,
        y: data.y,
        z: data.z,
        w: data.w,
        d: data.d,
        prevX: data.x,
        prevZ: data.z,
        move: data.move || null
    };
};

const buildLevel = (index) => {
    disposePlatforms();
    currentIndex = index;
    level = LEVELS[index];
    platforms = level.platforms.map(makePlatform);

    crystals = level.crystals.map(([x, y, z], crystalIndex) => {
        const mesh = new THREE.Mesh(geo.crystal, mat.crystal);
        const core = new THREE.Mesh(geo.crystalCore, mat.crystalCore);
        mesh.add(core);
        mesh.position.set(x, y, z);
        mesh.scale.setScalar(.9);
        levelGroup.add(mesh);
        return { mesh, x, y, z, baseY: y, collected: false, phase: crystalIndex * 1.7 };
    });

    checkpoints = level.checkpoints.map(([x, y, z]) => {
        const group = new THREE.Group();
        const ring = new THREE.Mesh(geo.checkpoint, mat.gold);
        group.add(ring);
        const fill = new THREE.Mesh(geo.shadow, mat.gold);
        fill.rotation.x = -Math.PI / 2;
        fill.scale.setScalar(1.2);
        fill.material = mat.gold;
        fill.position.y = -.7;
        group.add(fill);
        group.position.set(x, y, z);
        levelGroup.add(group);
        return { group, ring, x, y, z, active: false };
    });

    finish = null;
    const finishData = level.platforms.find((platform) => platform.finish);
    if (finishData) {
        const [fx, fy, fz] = level.finish;
        const group = new THREE.Group();
        const ring = new THREE.Mesh(geo.portal, mat.portal);
        group.add(ring);
        const fill = new THREE.Mesh(geo.portalFill, mat.portalFill);
        group.add(fill);
        const halo = new THREE.PointLight(0xffc23c, 8, 8, 2);
        group.add(halo);
        group.position.set(fx, fy + 1.2, fz);
        levelGroup.add(group);
        finish = { group, ring, x: fx, y: fy + 1.2, z: fz };
    }

    timeLeft = level.time;
    levelCrystals = 0;
    resetPlayerToStart();
    shell.hud.score(score);
    shell.hud.time(game.formatClock(timeLeft));
    shell.hud.level(`${String(index + 1).padStart(2, '0')} / 03`);
    shell.hud.extra(`0 / ${level.crystals.length}`);
    shell.setBest(shell.best());
    cameraReady = false;
};

const respawnPoint = { x: 0, y: 0, z: 2 };

const resetPlayerToStart = () => {
    const start = platforms[0];
    respawnPoint.x = start.baseX;
    respawnPoint.y = start.baseY + .05;
    respawnPoint.z = start.baseZ + 2;
    playerPos.set(respawnPoint.x, respawnPoint.y, respawnPoint.z);
    velocity.set(0, 0, 0);
    grounded = true;
    groundPlatform = start;
    jumpsUsed = 0;
    coyote = 0;
    jumpBuffer = 0;
    facing = Math.PI;
    player.position.copy(playerPos);
    player.rotation.y = facing;
    shadow.position.set(playerPos.x, playerPos.y + .02, playerPos.z);
};

/* Input ------------------------------------------------------------------- */

const keys = new Set();
const joystick = touch.joystick(shell.touchHost, { label: 'Movement stick' });
const jumpButton = touch.action(shell.touchHost, {
    label: 'Jump',
    text: 'Jump',
    onPress: () => requestJump()
});

const requestJump = () => {
    if (mode !== 'playing') return;
    jumpBuffer = .16;
};

const isLeft = () => keys.has('ArrowLeft') || keys.has('KeyA') || joystick.vector.x < -.22;
const isRight = () => keys.has('ArrowRight') || keys.has('KeyD') || joystick.vector.x > .22;
const isForward = () => keys.has('ArrowUp') || keys.has('KeyW') || joystick.vector.y > .22;
const isBack = () => keys.has('ArrowDown') || keys.has('KeyS') || joystick.vector.y < -.22;

document.addEventListener('keydown', (event) => {
    const code = event.code || '';
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        if (shell.state() === 'playing') event.preventDefault();
    }
    keys.add(code);
    if (code === 'Space' && !event.repeat) requestJump();
});

document.addEventListener('keyup', (event) => {
    keys.delete(event.code || '');
});

window.addEventListener('blur', () => {
    keys.clear();
});

/* Helpers ----------------------------------------------------------------- */

const platformTopAt = (x, z) => {
    let top = -Infinity;
    platforms.forEach((platform) => {
        if (Math.abs(x - platform.x) <= platform.w / 2 + .28 && Math.abs(z - platform.z) <= platform.d / 2 + .28) {
            top = Math.max(top, platform.y);
        }
    });
    return top;
};

const updateShadow = () => {
    const top = platformTopAt(playerPos.x, playerPos.z);
    if (!Number.isFinite(top)) {
        shadow.visible = false;
        return;
    }
    shadow.visible = true;
    shadow.position.set(playerPos.x, top + .02, playerPos.z);
    const height = Math.max(0, playerPos.y - top);
    shadow.material.opacity = Math.max(.06, .26 - height * .018);
    const scale = Math.max(.4, 1 - height * .045);
    shadow.scale.setScalar(scale);
};

const setScore = (value) => {
    score = Math.max(0, Math.round(value));
    shell.hud.score(score);
};

const collectCrystal = (crystal) => {
    crystal.collected = true;
    crystal.mesh.visible = false;
    levelCrystals += 1;
    totalCrystals += 1;
    setScore(score + 250);
    shell.hud.extra(`${levelCrystals} / ${level.crystals.length}`);
    spawnSparks(crystal.mesh.position);
    audio.pickup();
    game.vibrate(8);
};

const activateCheckpoint = (checkpoint) => {
    checkpoint.active = true;
    checkpoint.ring.material = mat.portal;
    checkpoint.ring.scale.setScalar(1.12);
    respawnPoint.x = checkpoint.x;
    respawnPoint.y = checkpoint.y - 1.2;
    respawnPoint.z = checkpoint.z;
    timeLeft += 4;
    setScore(score + 100);
    audio.checkpoint();
    shell.event('Checkpoint saved · +4 seconds');
};

const fall = () => {
    playerPos.set(respawnPoint.x, respawnPoint.y, respawnPoint.z);
    velocity.set(0, 0, 0);
    timeLeft = Math.max(1, timeLeft - 4);
    audio.hit();
    game.vibrate(18);
    shell.event('Recovered at checkpoint · -4 seconds');
};

const startLevelBanner = () => {
    shell.banner({
        kicker: `Island ${String(currentIndex + 1).padStart(2, '0')} · ${level.time} seconds`,
        title: level.name,
        sub: level.sub
    }, 1900);
};

const loadRun = () => {
    score = 0;
    totalCrystals = 0;
    runTime = 0;
    mode = 'playing';
    buildLevel(0);
    startLevelBanner();
    audio.start();
};

const finishRun = (victory) => {
    mode = 'ended';
    keys.clear();
    const levelText = `${String(currentIndex + 1).padStart(2, '0')} / 03`;
    if (victory) {
        audio.win();
        shell.finish({
            score,
            time: Math.max(1, Math.round(runTime)),
            level: levelText,
            extra: `${totalCrystals} / ${TOTAL_CRYSTALS}`,
            extraLabel: 'Crystals',
            kicker: 'All three islands clear',
            title: 'The sky is yours.',
            sub: `All three islands are clear. You found ${totalCrystals} of ${TOTAL_CRYSTALS} sky crystals, and the best run is saved.`
        });
    } else {
        audio.lose();
        shell.finish({
            score,
            level: levelText,
            extra: `${totalCrystals} / ${TOTAL_CRYSTALS}`,
            extraLabel: 'Crystals',
            kicker: `${level.name} · time up`,
            title: 'The sky ran out.',
            sub: 'The clock beat you to the portal. The islands are still there — and the checkpoints make the next climb shorter.'
        });
    }
};

const completeLevel = () => {
    if (mode !== 'playing') return;
    mode = 'clear';
    transition = 2.1;
    const bonus = 800 + Math.round(Math.max(0, timeLeft) * LEVEL_TIME_BONUS);
    setScore(score + bonus);
    audio.win();
    game.vibrate([12, 40, 12]);
    shell.banner({
        kicker: `Island ${String(currentIndex + 1).padStart(2, '0')} clear · +${bonus.toLocaleString('en-US')}`,
        title: 'Portal crossed.',
        sub: currentIndex === LEVELS.length - 1 ? 'That was the last island.' : 'The next island is already in the sky.'
    }, 1900);
};

/* Update ------------------------------------------------------------------ */

const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));

const updatePlatforms = (dt) => {
    platforms.forEach((platform) => {
        platform.prevX = platform.x;
        platform.prevZ = platform.z;
        if (platform.move) {
            const { axis, range, speed, phase } = platform.move;
            const offset = Math.sin(elapsed * speed + phase) * range;
            if (axis === 'x') platform.x = platform.baseX + offset;
            else platform.z = platform.baseZ + offset;
        }
        platform.group.position.set(platform.x, platform.y, platform.z);
    });
};

const updatePlayer = (dt) => {
    const speed = 8.4;
    let inputX = 0;
    let inputZ = 0;
    if (isLeft()) inputX -= 1;
    if (isRight()) inputX += 1;
    if (isForward()) inputZ -= 1;
    if (isBack()) inputZ += 1;
    if (inputX !== 0 && inputZ !== 0) {
        const length = Math.hypot(inputX, inputZ);
        inputX /= length;
        inputZ /= length;
    }

    const targetX = inputX * speed;
    const targetZ = inputZ * speed;
    velocity.x = damp(velocity.x, targetX, 11, dt);
    velocity.z = damp(velocity.z, targetZ, 11, dt);

    const previousX = playerPos.x;
    const previousZ = playerPos.z;
    const previousY = playerPos.y;

    playerPos.x += velocity.x * dt;
    playerPos.z += velocity.z * dt;

    if (groundPlatform && grounded) {
        playerPos.x += groundPlatform.x - groundPlatform.prevX;
        playerPos.z += groundPlatform.z - groundPlatform.prevZ;
    }

    jumpBuffer = Math.max(0, jumpBuffer - dt);
    coyote = Math.max(0, coyote - dt);

    const wasGrounded = grounded;
    grounded = false;
    const fellFrom = groundPlatform;
    groundPlatform = null;

    if (wasGrounded) coyote = .12;
    if (wasGrounded && jumpsUsed === 0) jumpsUsed = 0;

    if (jumpBuffer > 0) {
        if (jumpsUsed === 0 && (wasGrounded || coyote > 0)) {
            velocity.y = 11.6;
            jumpsUsed = 1;
            jumpBuffer = 0;
            coyote = 0;
            grounded = false;
            audio.jump();
        } else if (jumpsUsed === 1) {
            velocity.y = 10.4;
            jumpsUsed = 2;
            jumpBuffer = 0;
            audio.doubleJump();
            spawnSparks(new THREE.Vector3(playerPos.x, playerPos.y + .4, playerPos.z));
        }
    }

    velocity.y -= 31 * dt;
    playerPos.y += velocity.y * dt;

    platforms.forEach((platform) => {
        const withinX = Math.abs(playerPos.x - platform.x) <= platform.w / 2 + .3;
        const withinZ = Math.abs(playerPos.z - platform.z) <= platform.d / 2 + .3;
        if (!withinX || !withinZ) return;
        const top = platform.y;
        if (velocity.y <= 0 && previousY >= top - .06 && playerPos.y <= top + .09) {
            playerPos.y = top;
            velocity.y = 0;
            grounded = true;
            jumpsUsed = 0;
            coyote = .12;
            groundPlatform = platform;
        }
    });

    if (grounded && previousY < playerPos.y - .02) {
        playerPos.y = Math.min(playerPos.y, groundPlatform.y);
    }

    if (playerPos.y < -16) {
        fall();
        return;
    }

    if (wasGrounded && !grounded && fellFrom && jumpsUsed === 0) {
        jumpsUsed = 0;
    }

    const speedNow = Math.hypot(velocity.x, velocity.z);
    if (speedNow > .4) {
        const targetFacing = Math.atan2(velocity.x, velocity.z);
        let difference = targetFacing - facing;
        while (difference > Math.PI) difference -= Math.PI * 2;
        while (difference < -Math.PI) difference += Math.PI * 2;
        facing += difference * Math.min(1, dt * 14);
    }

    const bob = grounded && speedNow > .6 ? Math.sin(elapsed * 16) * .05 : 0;
    player.position.set(playerPos.x, playerPos.y + bob, playerPos.z);
    player.rotation.y = facing;
    leftFoot.position.z = .06 + (grounded && speedNow > .6 ? Math.sin(elapsed * 16) * .12 : 0);
    rightFoot.position.z = .06 - (grounded && speedNow > .6 ? Math.sin(elapsed * 16) * .12 : 0);

    updateShadow();
    player.visible = true;

    crystals.forEach((crystal) => {
        if (crystal.collected) return;
        if (Math.abs(playerPos.x - crystal.x) < .95
            && Math.abs(playerPos.z - crystal.z) < .95
            && Math.abs(playerPos.y + .9 - crystal.y) < 1.25) {
            collectCrystal(crystal);
        }
    });

    checkpoints.forEach((checkpoint) => {
        if (checkpoint.active) return;
        if (Math.abs(playerPos.x - checkpoint.x) < 1.2
            && Math.abs(playerPos.z - checkpoint.z) < 1.2
            && Math.abs(playerPos.y + .8 - checkpoint.y) < 1.7) {
            activateCheckpoint(checkpoint);
        }
    });

    if (finish) {
        if (Math.abs(playerPos.x - finish.x) < 1.5
            && Math.abs(playerPos.z - finish.z) < 1.5
            && Math.abs(playerPos.y + .9 - finish.y) < 2.2) {
            completeLevel();
        }
    }

    if (!Number.isFinite(playerPos.x) || !Number.isFinite(playerPos.z)) {
        fall();
    }
};

const updateCamera = (dt, instant = false) => {
    if (mode === 'attract') {
        const drift = Math.sin(elapsed * .18) * 5;
        camera.position.set(drift, 7.2 + Math.sin(elapsed * .24) * .6, 14);
        camera.lookAt(0, 2.4, -12);
        return;
    }
    const portrait = camera.aspect < .85;
    const back = portrait ? 14.2 : 11.4;
    const lift = portrait ? 7.9 : 7.1;
    const targetX = playerPos.x * .55;
    const targetY = playerPos.y + lift;
    const targetZ = playerPos.z + back;
    if (instant || !cameraReady) {
        camera.position.set(targetX, targetY, targetZ);
        cameraReady = true;
    } else {
        camera.position.x = damp(camera.position.x, targetX, 4.4, dt);
        camera.position.y = damp(camera.position.y, targetY, 4, dt);
        camera.position.z = damp(camera.position.z, targetZ, 5, dt);
    }
    camera.lookAt(playerPos.x * .62, playerPos.y + 1.7, playerPos.z - 5.4);
};

const updateAmbient = (dt) => {
    clouds.forEach((cluster) => {
        cluster.position.x += cluster.userData.speed * dt;
        if (cluster.position.x > 44) cluster.position.x = -44;
        if (cluster.position.x < -44) cluster.position.x = 44;
        cluster.position.y = cluster.userData.baseY + Math.sin(elapsed * .3 + cluster.userData.phase) * .5;
    });
    crystals.forEach((crystal) => {
        if (crystal.collected) return;
        crystal.mesh.rotation.y += dt * 1.4;
        crystal.mesh.rotation.x = Math.sin(elapsed * .9 + crystal.phase) * .18;
        crystal.mesh.position.y = crystal.baseY + Math.sin(elapsed * 1.8 + crystal.phase) * .16;
    });
    checkpoints.forEach((checkpoint) => {
        if (checkpoint.active) return;
        checkpoint.ring.rotation.z += dt * .8;
        checkpoint.ring.position.y = Math.sin(elapsed * 1.5) * .06;
    });
    if (finish) {
        finish.group.rotation.z += dt * .55;
        finish.ring.rotation.x = Math.sin(elapsed * .7) * .08;
        finish.group.position.y = finish.y + Math.sin(elapsed * 1.2) * .1;
    }
    sparkPool.forEach((spark) => {
        if (spark.life <= 0) return;
        spark.life -= dt;
        spark.vy -= 12 * dt;
        spark.mesh.position.x += spark.vx * dt;
        spark.mesh.position.y += spark.vy * dt;
        spark.mesh.position.z += spark.vz * dt;
        spark.mesh.rotation.y += dt * 8;
        spark.mesh.scale.setScalar(Math.max(.01, spark.life * 1.8));
        if (spark.life <= 0) spark.mesh.visible = false;
    });
};

const update = (dt) => {
    if (mode === 'playing') {
        timeLeft -= dt;
        runTime += dt;
        if (timeLeft <= 0) {
            timeLeft = 0;
            shell.hud.time('00:00');
            finishRun(false);
            return;
        }
        shell.hud.time(game.formatClock(timeLeft));
        updatePlatforms(dt);
        updatePlayer(dt);
        updateCamera(dt);
    } else if (mode === 'clear') {
        transition -= dt;
        updatePlatforms(dt);
        updateCamera(dt);
        player.position.y = playerPos.y + Math.sin(elapsed * 3) * .05;
        if (transition <= 0) {
            if (currentIndex >= LEVELS.length - 1) {
                finishRun(true);
            } else {
                buildLevel(currentIndex + 1);
                mode = 'playing';
                startLevelBanner();
                audio.start();
            }
        }
    } else if (mode === 'attract') {
        updatePlatforms(dt);
        updateCamera(dt);
    } else {
        updatePlatforms(dt);
        updateAmbient(dt);
        return;
    }
    updateAmbient(dt);
};

/* Loop -------------------------------------------------------------------- */

const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = camera.aspect < .85 ? 60 : 56;
    camera.updateProjectionMatrix();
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

/* Boot -------------------------------------------------------------------- */

buildLevel(0);
mode = 'attract';
shell.hud.best(shell.best());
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
    disposePlatforms();
    Object.values(geo).forEach((geometry) => geometry.dispose());
    Object.values(mat).forEach((material) => material.dispose());
});
