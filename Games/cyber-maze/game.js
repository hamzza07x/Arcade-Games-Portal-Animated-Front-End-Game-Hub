/* ==========================================================================
   CYBER MAZE — a three-grid neon labyrinth
   Procedural mazes, fog-of-war minimap, energy keys, a locked exit and
   patrolling sentinels. Built on the shared Arcade gameplay shell.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

const audio = window.ArcadeAudio;
const touch = window.ArcadeTouch;
const game = window.ArcadeGame;

const LEVELS = [
    { name: 'Signal Grid', sub: '9 × 9 · three keys', size: 9, keyCount: 3, sentinels: 2, time: 90, seed: 0x51a1 },
    { name: 'Firewall', sub: '13 × 13 · four keys', size: 13, keyCount: 4, sentinels: 3, time: 130, seed: 0x7e57 },
    { name: 'Black Core', sub: '17 × 17 · five keys', size: 17, keyCount: 5, sentinels: 4, time: 170, seed: 0x1ce }
];

const CELL = 3;
const WALL_HEIGHT = 1.7;
const TOTAL_KEYS = LEVELS.reduce((total, level) => total + level.keyCount, 0);
const KEY_POINTS = 450;
const KEY_BONUS_TIME = 5;
const EXIT_POINTS = 1500;

const shell = window.ArcadeShell.mount({
    id: 'cyber-maze',
    title: 'Cyber Maze',
    cabinet: '03',
    kicker: 'Neon labyrinth',
    tagline: 'Find the keys. Find the door.',
    description: 'Collect every energy key, unlock the exit and escape before the clock runs out. Sentinels patrol the corridors.',
    levels: LEVELS.map((level) => ({ name: level.name, sub: level.sub })),
    controls: [
        { label: 'Move', keys: ['WASD', 'Arrows'] },
        { label: 'Pause', keys: ['P', 'Esc'] }
    ],
    accent: '#5cf2b6',
    accent2: '#ffc857',
    bestKey: 'arcade-best-cyber-maze',
    bestFormat: 'score',
    timeKey: 'arcade-best-time-cyber-maze',
    extraLabel: 'Keys',
    touchHint: 'Use the D-pad to walk the grid. Keys unlock the exit; sentinels cost five seconds.',
    startNote: 'Three grids. Every key opens the same door. Falling into a sentinel costs time, not the run.'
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
scene.fog = new THREE.Fog(0x040a0f, 30, 88);
const camera = new THREE.PerspectiveCamera(48, 1, .1, 140);

const hemi = new THREE.HemisphereLight(0xd8fff4, 0x07130f, 1.7);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xd9fff5, 2);
keyLight.position.set(18, 30, 14);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0xffc857, .55);
rimLight.position.set(-16, 10, -20);
scene.add(rimLight);

/* Shared materials -------------------------------------------------------- */

const mat = {
    floor: new THREE.MeshStandardMaterial({ color: 0x07130f, roughness: .88, metalness: .08 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x0c2528, roughness: .55, metalness: .35, emissive: 0x031014, emissiveIntensity: .4 }),
    cap: new THREE.MeshStandardMaterial({ color: 0x0d2b24, roughness: .8, metalness: .1, emissive: 0x0a2c22, emissiveIntensity: .35 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x0b2f27, roughness: .35, metalness: .3, emissive: 0x27d6a4, emissiveIntensity: 1.05 }),
    player: new THREE.MeshStandardMaterial({ color: 0xcdfff0, roughness: .22, metalness: .35, emissive: 0x2ce6b2, emissiveIntensity: 1.3 }),
    playerCore: new THREE.MeshBasicMaterial({ color: 0xf4fffb }),
    ring: new THREE.MeshBasicMaterial({ color: 0x5cf2b6, transparent: true, opacity: .8, depthWrite: false }),
    key: new THREE.MeshStandardMaterial({ color: 0xffe29a, roughness: .25, metalness: .3, emissive: 0xffb020, emissiveIntensity: 1.4 }),
    keyCore: new THREE.MeshBasicMaterial({ color: 0xfff8db }),
    sentinel: new THREE.MeshStandardMaterial({ color: 0xff8a7a, roughness: .3, metalness: .35, emissive: 0xd9302f, emissiveIntensity: 1.2 }),
    sentinelRing: new THREE.MeshBasicMaterial({ color: 0xff5d5d, transparent: true, opacity: .72, depthWrite: false }),
    exitLocked: new THREE.MeshBasicMaterial({ color: 0xff5b64, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    exitOpen: new THREE.MeshBasicMaterial({ color: 0x6affc8, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    exitRing: new THREE.MeshStandardMaterial({ color: 0x9affe0, emissive: 0x2ce6b2, emissiveIntensity: 1.2, roughness: .3 }),
    exitCore: new THREE.MeshStandardMaterial({ color: 0xeafff8, emissive: 0x5cf2b6, emissiveIntensity: 1.5, roughness: .2 })
};

/* Shared geometry --------------------------------------------------------- */

const geo = {
    box: new THREE.BoxGeometry(1, 1, 1),
    floor: new THREE.PlaneGeometry(1, 1),
    player: new THREE.SphereGeometry(.58, 18, 14),
    playerCore: new THREE.IcosahedronGeometry(.3, 1),
    playerRing: new THREE.TorusGeometry(.8, .05, 8, 30),
    key: new THREE.OctahedronGeometry(.4, 0),
    keyCore: new THREE.OctahedronGeometry(.18, 0),
    sentinel: new THREE.SphereGeometry(.55, 14, 11),
    sentinelRing: new THREE.TorusGeometry(.85, .05, 8, 26),
    exitRing: new THREE.TorusGeometry(1.5, .07, 8, 34),
    exitCore: new THREE.IcosahedronGeometry(.38, 0),
    force: new THREE.CylinderGeometry(1.35, 1.35, 2.5, 26, 1, true)
};

/* Groups and player ------------------------------------------------------- */

const levelGroup = new THREE.Group();
scene.add(levelGroup);

const player = new THREE.Group();
const playerBall = new THREE.Mesh(geo.player, mat.player);
playerBall.position.y = .72;
player.add(playerBall);
const playerCore = new THREE.Mesh(geo.playerCore, mat.playerCore);
playerBall.add(playerCore);
const playerRing = new THREE.Mesh(geo.playerRing, mat.ring);
playerRing.rotation.x = Math.PI / 2;
playerRing.position.y = .08;
player.add(playerRing);
const playerLight = new THREE.PointLight(0x4ff2c0, 16, 13, 2);
playerLight.position.y = 1.1;
player.add(playerLight);
const playerNose = new THREE.Mesh(new THREE.ConeGeometry(.16, .36, 6), mat.playerCore);
playerNose.rotation.x = Math.PI / 2;
playerNose.position.set(0, .72, .58);
player.add(playerNose);
const playerMarker = new THREE.Mesh(geo.key, mat.exitCore);
playerMarker.scale.setScalar(.52);
playerMarker.position.y = 2.35;
player.add(playerMarker);
scene.add(player);

/* Minimap ----------------------------------------------------------------- */

const minimap = document.createElement('canvas');
minimap.className = 'cm-minimap';
minimap.width = 264;
minimap.height = 264;
minimap.setAttribute('aria-hidden', 'true');
shell.root.appendChild(minimap);
const mapContext = minimap.getContext('2d');

/* Runtime ----------------------------------------------------------------- */

let maze = [];
let mazeSize = 9;
let grid = null;
let floor = null;
let wallMesh = null;
let capMesh = null;
let mazeOffset = 6;
let exit = null;
let keyPickups = [];
let sentinels = [];
let corridorCells = [];
let distFromStart = [];
let currentIndex = 0;
let level = LEVELS[0];
let mode = 'attract';
let score = 0;
let timeLeft = LEVELS[0].time;
let runTime = 0;
let levelKeys = 0;
let keysCollectedTotal = 0;
let playerPos = new THREE.Vector3();
let velocity = new THREE.Vector2();
let facing = 0;
let invulnerable = 0;
let transition = 0;
let elapsed = 0;
let lastTime = performance.now();
let frameRequest = 0;
let cameraReady = false;
let eventCooldown = 0;
let mapTimer = 0;
let minimapVisible = true;

const visited = new Set();
const discoveredKeys = new Set();
let exitDiscovered = false;

/* Helpers ----------------------------------------------------------------- */

const rand = (seed) => {
    let value = seed >>> 0;
    return () => {
        value += 0x6d2b79f5;
        let result = value;
        result = Math.imul(result ^ (result >>> 15), result | 1);
        result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
        return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
};

const cellKey = (x, z) => `${x},${z}`;
const worldX = (x) => (x - mazeOffset) * CELL;
const worldZ = (z) => (z - mazeOffset) * CELL;
const toCellX = (x) => Math.round(x / CELL + mazeOffset);
const toCellZ = (z) => Math.round(z / CELL + mazeOffset);

const createMaze = (size, seed) => {
    const random = rand(seed);
    const cells = Array.from({ length: size }, () => Array(size).fill(1));
    const stack = [[1, 1]];
    cells[1][1] = 0;
    const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]];

    while (stack.length) {
        const [x, z] = stack[stack.length - 1];
        const options = [];
        dirs.forEach(([dx, dz]) => {
            const nx = x + dx;
            const nz = z + dz;
            if (nx > 0 && nx < size - 1 && nz > 0 && nz < size - 1 && cells[nz][nx] === 1) {
                options.push([nx, nz, x + dx / 2, z + dz / 2]);
            }
        });
        if (!options.length) {
            stack.pop();
            continue;
        }
        const choice = options[Math.floor(random() * options.length)];
        cells[choice[3]][choice[2]] = 0;
        cells[choice[1]][choice[0]] = 0;
        stack.push([choice[0], choice[1]]);
    }

    // Braid a handful of walls so the maze has loops and escape routes.
    const candidates = [];
    for (let z = 1; z < size - 1; z += 1) {
        for (let x = 1; x < size - 1; x += 1) {
            if (cells[z][x] !== 1) continue;
            const horizontal = cells[z][x - 1] === 0 && cells[z][x + 1] === 0 && cells[z - 1][x] === 1 && cells[z + 1][x] === 1;
            const vertical = cells[z - 1][x] === 0 && cells[z + 1][x] === 0 && cells[z][x - 1] === 1 && cells[z][x + 1] === 1;
            if (horizontal || vertical) candidates.push([x, z]);
        }
    }
    const braidCount = Math.floor(candidates.length * .08);
    for (let index = 0; index < braidCount; index += 1) {
        const pick = Math.floor(random() * candidates.length);
        const [x, z] = candidates.splice(pick, 1)[0];
        cells[z][x] = 0;
    }

    return cells;
};

const bfs = (cells, start) => {
    const size = cells.length;
    const distance = Array.from({ length: size }, () => Array(size).fill(-1));
    const previous = Array.from({ length: size }, () => Array(size).fill(null));
    const queue = [{ x: start.x, z: start.z }];
    distance[start.z][start.x] = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let head = 0; head < queue.length; head += 1) {
        const cell = queue[head];
        dirs.forEach(([dx, dz]) => {
            const x = cell.x + dx;
            const z = cell.z + dz;
            if (x < 0 || z < 0 || x >= size || z >= size) return;
            if (cells[z][x] === 1 || distance[z][x] !== -1) return;
            distance[z][x] = distance[cell.z][cell.x] + 1;
            previous[z][x] = { x: cell.x, z: cell.z };
            queue.push({ x, z });
        });
    }
    return { distance, previous };
};

const pathTo = (previous, target) => {
    const path = [];
    let current = target;
    while (current) {
        path.push(current);
        current = previous[current.z]?.[current.x] || null;
    }
    return path.reverse();
};

const setScore = (value) => {
    score = Math.max(0, Math.round(value));
    shell.hud.score(score);
};

const updateKeysHud = () => {
    shell.hud.extra(`${levelKeys} / ${level.keyCount}`);
};

const themeIsLight = () => document.documentElement.getAttribute('data-theme') === 'light';

const applyPalette = () => {
    const light = themeIsLight();
    const background = light ? 0xe7f1ea : 0x040a0f;
    scene.fog.color.set(background);
    mat.floor.color.set(light ? 0xd9e9df : 0x07130f);
    mat.wall.color.set(light ? 0xcfe2d7 : 0x0c2528);
    mat.wall.emissive.set(light ? 0x86bfa4 : 0x031014);
    mat.wall.emissiveIntensity = light ? .25 : .4;
    mat.cap.color.set(light ? 0xd7e8dd : 0x0d2b24);
    mat.cap.emissive.set(light ? 0x3f7a63 : 0x0a2c22);
    mat.cap.emissiveIntensity = light ? .12 : .35;
    mat.trim.color.set(light ? 0xbfe4d4 : 0x0b2f27);
    mat.trim.emissive.set(light ? 0x2c9f7b : 0x27d6a4);
    mat.trim.emissiveIntensity = light ? .5 : 1.05;
    mat.player.emissiveIntensity = light ? 1 : 1.3;
    hemi.intensity = light ? 2.4 : 1.7;
    keyLight.intensity = light ? 2.6 : 2;
    if (grid) {
        grid.material.color.set(light ? 0x3c9a7b : 0x2bbf9c);
        grid.material.opacity = light ? .2 : .15;
    }
};

/* Level construction ------------------------------------------------------ */

const disposeLevel = () => {
    levelGroup.clear();
    if (grid) {
        grid.geometry.dispose();
        grid.material.dispose();
        grid = null;
    }
    wallMesh = null;
    capMesh = null;
    exit = null;
    keyPickups = [];
    sentinels = [];
};

const makeExit = (cell) => {
    const group = new THREE.Group();
    group.position.set(worldX(cell.x), 0, worldZ(cell.z));

    const ring = new THREE.Mesh(geo.exitRing, mat.exitRing);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = .12;
    group.add(ring);

    const core = new THREE.Mesh(geo.exitCore, mat.exitCore);
    core.position.y = 1.45;
    group.add(core);

    const force = new THREE.Mesh(geo.force, mat.exitLocked);
    force.position.y = 1.25;
    group.add(force);

    const light = new THREE.PointLight(0xff6b6b, 7, 8, 2);
    light.position.y = 1.3;
    group.add(light);

    levelGroup.add(group);
    return { group, ring, core, force, light, x: group.position.x, z: group.position.z, open: false };
};

const makeKey = (cell, index) => {
    const mesh = new THREE.Mesh(geo.key, mat.key);
    mesh.position.set(worldX(cell.x), 1.05, worldZ(cell.z));
    const core = new THREE.Mesh(geo.keyCore, mat.keyCore);
    mesh.add(core);
    levelGroup.add(mesh);
    return { cell, mesh, index, collected: false };
};

const makeSentinel = (cell, index) => {
    const mesh = new THREE.Group();
    const body = new THREE.Mesh(geo.sentinel, mat.sentinel);
    body.position.y = .8;
    mesh.add(body);
    const ring = new THREE.Mesh(geo.sentinelRing, mat.sentinelRing);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = .18;
    mesh.add(ring);
    const eye = new THREE.Mesh(geo.playerCore, mat.sentinel);
    eye.scale.setScalar(.55);
    eye.position.set(0, .88, .42);
    mesh.add(eye);
    const marker = new THREE.Mesh(geo.key, mat.sentinel);
    marker.scale.setScalar(.3);
    marker.position.y = 2.05;
    mesh.add(marker);
    mesh.position.set(worldX(cell.x), 0, worldZ(cell.z));
    levelGroup.add(mesh);
    return {
        mesh,
        cell: { x: cell.x, z: cell.z },
        path: [],
        think: .2 + index * .17,
        speed: 2.5 + index * .16,
        phase: index * 1.4
    };
};

const buildLevel = (index) => {
    disposeLevel();
    currentIndex = index;
    level = LEVELS[index];
    mazeSize = level.size;
    mazeOffset = (mazeSize - 1) / 2;
    maze = createMaze(mazeSize, level.seed);
    corridorCells = [];
    for (let z = 0; z < mazeSize; z += 1) {
        for (let x = 0; x < mazeSize; x += 1) {
            if (maze[z][x] === 0) corridorCells.push({ x, z });
        }
    }

    const start = { x: 1, z: 1 };
    const search = bfs(maze, start);
    distFromStart = search.distance;

    let far = start;
    corridorCells.forEach((cell) => {
        if (distFromStart[cell.z][cell.x] > distFromStart[far.z][far.x]) far = cell;
    });

    // Floor and grid.
    const span = mazeSize * CELL;
    if (!floor) {
        floor = new THREE.Mesh(geo.floor, mat.floor);
        floor.rotation.x = -Math.PI / 2;
        levelGroup.add(floor);
    }
    floor.scale.set(span + 70, span + 70, 1);
    floor.position.y = 0;

    grid = new THREE.GridHelper(span, mazeSize, 0x2bbf9c, 0x1b7d67);
    grid.position.y = .025;
    grid.material.transparent = true;
    grid.material.opacity = themeIsLight() ? .2 : .15;
    grid.material.depthWrite = false;
    levelGroup.add(grid);

    // Walls, one instanced mesh and one glowing cap mesh.
    const walls = [];
    for (let z = 0; z < mazeSize; z += 1) {
        for (let x = 0; x < mazeSize; x += 1) {
            if (maze[z][x] === 1) walls.push({ x, z });
        }
    }

    wallMesh = new THREE.InstancedMesh(geo.box, mat.wall, walls.length);
    capMesh = new THREE.InstancedMesh(geo.box, mat.cap, walls.length);
    const trimMesh = new THREE.InstancedMesh(geo.box, mat.trim, walls.length * 4);
    const dummy = new THREE.Object3D();
    let trimIndex = 0;
    walls.forEach((cell, wallIndex) => {
        const x = worldX(cell.x);
        const z = worldZ(cell.z);
        dummy.position.set(x, WALL_HEIGHT / 2, z);
        dummy.scale.set(CELL, WALL_HEIGHT, CELL);
        dummy.updateMatrix();
        wallMesh.setMatrixAt(wallIndex, dummy.matrix);

        dummy.position.set(x, WALL_HEIGHT + .025, z);
        dummy.scale.set(CELL * .94, .05, CELL * .94);
        dummy.updateMatrix();
        capMesh.setMatrixAt(wallIndex, dummy.matrix);

        const edges = [
            [x, z - CELL / 2 + .035, CELL, .06, .07],
            [x, z + CELL / 2 - .035, CELL, .06, .07],
            [x - CELL / 2 + .035, z, .07, .06, CELL],
            [x + CELL / 2 - .035, z, .07, .06, CELL]
        ];
        edges.forEach(([ex, ez, sx, sy, sz]) => {
            dummy.position.set(ex, WALL_HEIGHT + .055, ez);
            dummy.scale.set(sx, sy, sz);
            dummy.updateMatrix();
            trimMesh.setMatrixAt(trimIndex, dummy.matrix);
            trimIndex += 1;
        });
    });
    wallMesh.instanceMatrix.needsUpdate = true;
    capMesh.instanceMatrix.needsUpdate = true;
    trimMesh.instanceMatrix.needsUpdate = true;
    levelGroup.add(wallMesh, capMesh, trimMesh);

    // Exit at the farthest cell.
    exit = makeExit(far);

    // Keys spread across the far, middle and near parts of the maze.
    const candidates = corridorCells
        .filter((cell) => distFromStart[cell.z][cell.x] >= 3 && !(cell.x === far.x && cell.z === far.z))
        .sort((a, b) => distFromStart[b.z][b.x] - distFromStart[a.z][a.x]);
    const maxDistance = Math.max(1, distFromStart[far.z][far.x]);
    keyPickups = [];
    for (let keyIndex = 0; keyIndex < level.keyCount; keyIndex += 1) {
        const targetDistance = maxDistance * (.74 - keyIndex * (.48 / Math.max(1, level.keyCount - 1)));
        let best = null;
        let bestDelta = Infinity;
        candidates.forEach((cell) => {
            if (keyPickups.some((pickup) => pickup.cell.x === cell.x && pickup.cell.z === cell.z)) return;
            const delta = Math.abs(distFromStart[cell.z][cell.x] - targetDistance)
                + Math.hypot(cell.x - start.x, cell.z - start.z) * .2;
            if (delta < bestDelta) {
                bestDelta = delta;
                best = cell;
            }
        });
        if (best) keyPickups.push(makeKey(best, keyIndex));
    }

    // Sentinels spawn away from the start and away from each other.
    const spawnPool = corridorCells.filter((cell) => {
        const distance = distFromStart[cell.z][cell.x];
        return distance > maxDistance * .28 && distance < maxDistance * .92;
    });
    sentinels = [];
    for (let sentinelIndex = 0; sentinelIndex < level.sentinels; sentinelIndex += 1) {
        let best = spawnPool[0] || far;
        let bestScore = -Infinity;
        spawnPool.forEach((cell) => {
            const minDistance = Math.min(...sentinels.map((sentinel) => Math.hypot(cell.x - sentinel.cell.x, cell.z - sentinel.cell.z)), 99);
            const value = Math.min(minDistance, 8) + Math.random() * 2;
            if (value > bestScore) {
                bestScore = value;
                best = cell;
            }
        });
        sentinels.push(makeSentinel(best, sentinelIndex));
    }

    const spawn = { x: worldX(start.x), z: worldZ(start.z) };
    playerPos.set(spawn.x, 0, spawn.z);
    velocity.set(0, 0);
    facing = 0;
    player.position.set(playerPos.x, 0, playerPos.z);
    player.rotation.y = 0;
    invulnerable = 1.2;
    playerRing.visible = true;

    visited.clear();
    discoveredKeys.clear();
    exitDiscovered = false;
    markExplored();

    levelKeys = 0;
    timeLeft = level.time;
    transition = 0;
    cameraReady = false;
    applyPalette();
    shell.hud.score(score);
    shell.hud.time(game.formatClock(timeLeft));
    shell.hud.level(`${String(index + 1).padStart(2, '0')} / 03`);
    updateKeysHud();
    shell.setBest(shell.best());
    drawMap();
};

/* Exploration and minimap ------------------------------------------------ */

const markExplored = () => {
    const px = toCellX(playerPos.x);
    const pz = toCellZ(playerPos.z);
    for (let z = pz - 1; z <= pz + 1; z += 1) {
        for (let x = px - 1; x <= px + 1; x += 1) {
            if (x < 0 || z < 0 || x >= mazeSize || z >= mazeSize) continue;
            if (maze[z][x] === 0) visited.add(cellKey(x, z));
        }
    }
    keyPickups.forEach((pickup) => {
        if (Math.abs(pickup.cell.x - px) <= 3 && Math.abs(pickup.cell.z - pz) <= 3) discoveredKeys.add(pickup.index);
    });
    if (exit && Math.abs(toCellX(exit.x) - px) <= 3 && Math.abs(toCellZ(exit.z) - pz) <= 3) exitDiscovered = true;
};

const mapPalette = () => (themeIsLight() ? {
    panel: 'rgba(246, 249, 242, .94)',
    cell: 'rgba(117, 149, 135, .16)',
    wall: '#b3c9bd',
    seen: '#dcebe2',
    key: '#b17b13',
    exit: '#178a64',
    sentinel: '#cf423f',
    player: '#0b2e25',
    line: 'rgba(23, 72, 56, .2)'
} : {
    panel: 'rgba(3, 12, 10, .9)',
    cell: 'rgba(92, 242, 182, .07)',
    wall: '#183832',
    seen: '#0f3c35',
    key: '#ffd166',
    exit: '#5cf2b6',
    sentinel: '#ff615f',
    player: '#eafff8',
    line: 'rgba(92, 242, 182, .18)'
});

const drawMap = () => {
    if (!mapContext) return;
    const palette = mapPalette();
    const size = minimap.width;
    const pad = 12;
    const cellSize = (size - pad * 2) / mazeSize;
    mapContext.clearRect(0, 0, size, size);
    mapContext.fillStyle = palette.panel;
    mapContext.fillRect(0, 0, size, size);

    for (let z = 0; z < mazeSize; z += 1) {
        for (let x = 0; x < mazeSize; x += 1) {
            const px = pad + x * cellSize;
            const pz = pad + z * cellSize;
            if (maze[z][x] === 1) {
                mapContext.fillStyle = palette.wall;
                mapContext.fillRect(px + .5, pz + .5, cellSize - 1, cellSize - 1);
            } else if (visited.has(cellKey(x, z))) {
                mapContext.fillStyle = palette.seen;
                mapContext.fillRect(px + .5, pz + .5, cellSize - 1, cellSize - 1);
            } else {
                mapContext.fillStyle = palette.cell;
                mapContext.fillRect(px + .5, pz + .5, cellSize - 1, cellSize - 1);
            }
        }
    }

    const dot = (x, z, radius, color) => {
        mapContext.fillStyle = color;
        mapContext.beginPath();
        mapContext.arc(pad + (x + .5) * cellSize, pad + (z + .5) * cellSize, radius, 0, Math.PI * 2);
        mapContext.fill();
    };

    keyPickups.forEach((pickup) => {
        if (!discoveredKeys.has(pickup.index) || pickup.collected) return;
        const px = pad + (pickup.cell.x + .5) * cellSize;
        const pz = pad + (pickup.cell.z + .5) * cellSize;
        mapContext.save();
        mapContext.translate(px, pz);
        mapContext.rotate(elapsed * .6);
        mapContext.fillStyle = palette.key;
        const radius = Math.max(2.2, cellSize * .3);
        mapContext.fillRect(-radius * .5, -radius, radius, radius * 2);
        mapContext.restore();
    });

    if (exitDiscovered && exit) {
        const ex = toCellX(exit.x);
        const ez = toCellZ(exit.z);
        mapContext.strokeStyle = palette.exit;
        mapContext.lineWidth = Math.max(2, cellSize * .18);
        mapContext.beginPath();
        mapContext.arc(pad + (ex + .5) * cellSize, pad + (ez + .5) * cellSize, Math.max(3, cellSize * .32), 0, Math.PI * 2);
        mapContext.stroke();
    }

    const pxCell = toCellX(playerPos.x);
    const pzCell = toCellZ(playerPos.z);
    sentinels.forEach((sentinel) => {
        const sx = sentinel.mesh.position.x;
        const sz = sentinel.mesh.position.z;
        const visible = visited.has(cellKey(sentinel.cell.x, sentinel.cell.z))
            || Math.abs(sentinel.cell.x - pxCell) <= 4 && Math.abs(sentinel.cell.z - pzCell) <= 4;
        if (!visible) return;
        dot(sx / CELL + mazeOffset, sz / CELL + mazeOffset, Math.max(2.2, cellSize * .25), palette.sentinel);
    });

    dot(pxCell, pzCell, Math.max(2.6, cellSize * .3), palette.player);
};

/* Input ------------------------------------------------------------------- */

const inputKeys = new Set();
const dpad = touch.dpad(shell.touchHost, { label: 'Direction pad' });

document.addEventListener('keydown', (gameEvent) => {
    const code = gameEvent.code || '';
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code) && mode === 'playing') {
        gameEvent.preventDefault();
    }
    inputKeys.add(code);
});
document.addEventListener('keyup', (gameEvent) => {
    inputKeys.delete(gameEvent.code || '');
});
window.addEventListener('blur', () => inputKeys.clear());

const inputVector = () => {
    let x = 0;
    let z = 0;
    if (inputKeys.has('KeyA') || inputKeys.has('ArrowLeft') || dpad.vector.x < 0) x -= 1;
    if (inputKeys.has('KeyD') || inputKeys.has('ArrowRight') || dpad.vector.x > 0) x += 1;
    if (inputKeys.has('KeyW') || inputKeys.has('ArrowUp') || dpad.vector.y > 0) z -= 1;
    if (inputKeys.has('KeyS') || inputKeys.has('ArrowDown') || dpad.vector.y < 0) z += 1;
    if (x !== 0 && z !== 0) {
        const length = Math.SQRT2;
        x /= length;
        z /= length;
    }
    return { x, z };
};

/* Collision --------------------------------------------------------------- */

const wallAt = (x, z) => x < 0 || z < 0 || x >= mazeSize || z >= mazeSize || maze[z][x] === 1;

const collides = (x, z) => {
    const gridX = Math.round(x / CELL + mazeOffset);
    const gridZ = Math.round(z / CELL + mazeOffset);
    const radius = .46;
    for (let cz = gridZ - 1; cz <= gridZ + 1; cz += 1) {
        for (let cx = gridX - 1; cx <= gridX + 1; cx += 1) {
            if (!wallAt(cx, cz)) continue;
            const wx = worldX(cx);
            const wz = worldZ(cz);
            if (Math.abs(x - wx) < CELL / 2 + radius && Math.abs(z - wz) < CELL / 2 + radius) return true;
        }
    }
    return false;
};

const keepOutOfExit = () => {
    if (!exit || exit.open) return;
    const dx = playerPos.x - exit.x;
    const dz = playerPos.z - exit.z;
    const distance = Math.hypot(dx, dz);
    const minimum = 1.45;
    if (distance < minimum) {
        if (distance < .001) {
            playerPos.x = exit.x + minimum;
        } else {
            playerPos.x = exit.x + (dx / distance) * minimum;
            playerPos.z = exit.z + (dz / distance) * minimum;
        }
    }
};

/* Pickups and level flow -------------------------------------------------- */

const unlockExit = () => {
    if (!exit || exit.open) return;
    exit.open = true;
    exit.force.material = mat.exitOpen;
    exit.force.visible = false;
    exit.ring.material = mat.exitRing;
    exit.light.color.set(0x5cf2b6);
    audio.power();
    shell.event('All keys collected · exit unlocked');
    game.vibrate([10, 30, 10]);
};

const collectKey = (pickup) => {
    pickup.collected = true;
    pickup.mesh.visible = false;
    levelKeys += 1;
    keysCollectedTotal += 1;
    timeLeft += KEY_BONUS_TIME;
    setScore(score + KEY_POINTS);
    updateKeysHud();
    audio.key();
    shell.event(`Key ${levelKeys} of ${level.keyCount} · +5 seconds`);
    game.vibrate(8);
    if (levelKeys >= level.keyCount) unlockExit();
};

const startLevelBanner = () => {
    shell.banner({
        kicker: `Grid ${String(currentIndex + 1).padStart(2, '0')} · ${level.keyCount} keys`,
        title: level.name,
        sub: level.sub
    }, 1900);
};

const loadRun = () => {
    score = 0;
    keysCollectedTotal = 0;
    runTime = 0;
    mode = 'playing';
    buildLevel(0);
    startLevelBanner();
    updateKeysHud();
    audio.start();
};

const completeLevel = () => {
    if (mode !== 'playing') return;
    mode = 'clear';
    transition = 2.2;
    const bonus = EXIT_POINTS + Math.round(timeLeft) * 12;
    setScore(score + bonus);
    audio.win();
    game.vibrate([12, 40, 12]);
    shell.banner({
        kicker: `Exit unlocked · +${bonus.toLocaleString('en-US')}`,
        title: 'Grid cleared.',
        sub: currentIndex === LEVELS.length - 1 ? 'That was the black core.' : 'The next grid is already waiting.'
    }, 1900);
    exit.force.visible = false;
};

const finishRun = (victory) => {
    mode = 'ended';
    inputKeys.clear();
    const levelText = `${String(currentIndex + 1).padStart(2, '0')} / 03`;
    if (victory) {
        audio.win();
        shell.finish({
            score,
            time: Math.max(1, Math.round(runTime)),
            level: levelText,
            extra: `${keysCollectedTotal} / ${TOTAL_KEYS}`,
            extraLabel: 'Keys',
            kicker: 'All three grids escaped',
            title: 'The maze is yours.',
            sub: `You found ${keysCollectedTotal} of ${TOTAL_KEYS} keys and walked out of the black core. The next grid is already being generated.`
        });
    } else {
        audio.lose();
        shell.finish({
            score,
            level: levelText,
            extra: `${keysCollectedTotal} / ${TOTAL_KEYS}`,
            extraLabel: 'Keys',
            kicker: `${level.name} · time up`,
            title: 'The grid locked down.',
            sub: 'The clock closed the corridor. The maze is seeded the same every run — learn the turns and take the keys faster.'
        });
    }
};

/* Sentinels --------------------------------------------------------------- */

const chooseSentinelTarget = (sentinel) => {
    const startCell = { x: sentinel.cell.x, z: sentinel.cell.z };
    const search = bfs(maze, startCell);
    const playerCell = { x: toCellX(playerPos.x), z: toCellZ(playerPos.z) };
    const playerDistance = search.distance[playerCell.z]?.[playerCell.x] ?? -1;
    let target = null;
    if (invulnerable <= 0 && playerDistance >= 0 && playerDistance <= 5) {
        target = playerCell;
    } else {
        const pool = corridorCells.filter((cell) => {
            const distance = search.distance[cell.z][cell.x];
            return distance >= 3 && distance <= 8;
        });
        target = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    }
    if (!target) return;
    const path = pathTo(search.previous, target).slice(1);
    if (path.length) sentinel.path = path;
    sentinel.think = .55 + Math.random() * .5;
};

const hitPlayer = () => {
    if (invulnerable > 0 || mode !== 'playing') return;
    invulnerable = 1.8;
    timeLeft = Math.max(0, timeLeft - 5);
    setScore(score - 150);
    audio.hit();
    game.vibrate(35);
    playerPos.set(worldX(1), 0, worldZ(1));
    velocity.set(0, 0);
    cameraReady = false;
    shell.event('Sentinel strike · -5 seconds');
    if (timeLeft <= 0) finishRun(false);
};

const updateSentinels = (dt) => {
    sentinels.forEach((sentinel) => {
        sentinel.think -= dt;
        if (!sentinel.path.length || sentinel.think <= 0) chooseSentinelTarget(sentinel);
        const next = sentinel.path[0];
        if (!next) return;
        const targetX = worldX(next.x);
        const targetZ = worldZ(next.z);
        const dx = targetX - sentinel.mesh.position.x;
        const dz = targetZ - sentinel.mesh.position.z;
        const distance = Math.hypot(dx, dz);
        const step = sentinel.speed * dt;
        if (distance <= step) {
            sentinel.mesh.position.set(targetX, 0, targetZ);
            sentinel.cell = next;
            sentinel.path.shift();
        } else {
            sentinel.mesh.position.x += (dx / distance) * step;
            sentinel.mesh.position.z += (dz / distance) * step;
        }

        const playerDistance = Math.hypot(playerPos.x - sentinel.mesh.position.x, playerPos.z - sentinel.mesh.position.z);
        if (playerDistance < 1.05) hitPlayer();
    });
};

/* Update ------------------------------------------------------------------ */

const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));

const updatePlayer = (dt) => {
    const input = inputVector();
    const speed = 6.5;
    velocity.x = damp(velocity.x, input.x * speed, 13, dt);
    velocity.y = damp(velocity.y, input.z * speed, 13, dt);

    const nextX = playerPos.x + velocity.x * dt;
    if (!collides(nextX, playerPos.z)) playerPos.x = nextX;
    else velocity.x = 0;

    const nextZ = playerPos.z + velocity.y * dt;
    if (!collides(playerPos.x, nextZ)) playerPos.z = nextZ;
    else velocity.y = 0;

    keepOutOfExit();

    const moving = Math.hypot(velocity.x, velocity.y);
    if (moving > .25) {
        const targetFacing = Math.atan2(velocity.x, velocity.y);
        let difference = targetFacing - facing;
        while (difference > Math.PI) difference -= Math.PI * 2;
        while (difference < -Math.PI) difference += Math.PI * 2;
        facing += difference * Math.min(1, dt * 12);
    }

    player.position.x = playerPos.x;
    player.position.z = playerPos.z;
    player.rotation.y = facing;
    playerBall.position.y = .72 + Math.sin(elapsed * 4) * .06;
    playerRing.rotation.z += dt * 2.1;
    playerRing.scale.setScalar(1 + Math.sin(elapsed * 3.5) * .08);
    playerMarker.rotation.y += dt * 1.5;
    playerMarker.position.y = 2.35 + Math.sin(elapsed * 2.8) * .14;
    playerNose.visible = moving > .25;
    player.visible = invulnerable <= 0 || Math.floor(elapsed * 10) % 2 === 0;

    markExplored();

    keyPickups.forEach((pickup) => {
        if (pickup.collected) return;
        if (Math.hypot(playerPos.x - pickup.mesh.position.x, playerPos.z - pickup.mesh.position.z) < 1.05) {
            collectKey(pickup);
        }
    });

    if (exit && exit.open) {
        if (Math.hypot(playerPos.x - exit.x, playerPos.z - exit.z) < 1.25) completeLevel();
    } else if (exit) {
        const missing = level.keyCount - levelKeys;
        if (Math.hypot(playerPos.x - exit.x, playerPos.z - exit.z) < 1.65 && eventCooldown <= 0) {
            shell.event(`Exit locked · ${missing} key${missing === 1 ? '' : 's'} missing`);
            eventCooldown = 2.4;
        }
    }
};

const updateCamera = (dt, instant = false) => {
    if (mode === 'attract') {
        const radius = mazeSize * CELL * .72;
        camera.position.set(Math.sin(elapsed * .12) * radius, mazeSize * 1.35 + 8, Math.cos(elapsed * .12) * radius + 8);
        camera.lookAt(0, 0, 0);
        return;
    }
    const portrait = camera.aspect < .85;
    const back = portrait ? 14.6 : 11.4;
    const height = portrait ? 17.4 : 14.6;
    const targetX = playerPos.x;
    const targetZ = playerPos.z + back;
    if (instant || !cameraReady) {
        camera.position.set(targetX, height, targetZ);
        cameraReady = true;
    } else {
        camera.position.x = damp(camera.position.x, targetX, 6, dt);
        camera.position.z = damp(camera.position.z, targetZ, 6, dt);
        camera.position.y = damp(camera.position.y, height, 6, dt);
    }
    camera.lookAt(playerPos.x, 0, playerPos.z - 2);
};

const updateAmbient = (dt) => {
    keyPickups.forEach((pickup) => {
        if (pickup.collected) return;
        pickup.mesh.rotation.y += dt * 1.7;
        pickup.mesh.position.y = 1.05 + Math.sin(elapsed * 2.1 + pickup.index) * .12;
    });
    sentinels.forEach((sentinel) => {
        sentinel.mesh.children[0].rotation.y += dt * .7;
        sentinel.mesh.children[1].rotation.z += dt * 1.9;
        sentinel.mesh.position.y = Math.sin(elapsed * 2.4 + sentinel.phase) * .05;
    });
    if (exit) {
        exit.ring.rotation.z += dt * 1.3;
        exit.core.rotation.y += dt * 1.5;
        exit.core.position.y = 1.45 + Math.sin(elapsed * 2) * .1;
        if (!exit.open) {
            exit.force.scale.setScalar(1 + Math.sin(elapsed * 3) * .04);
            exit.force.material.opacity = .16 + Math.sin(elapsed * 2.6) * .05;
        }
    }
    if (minimapVisible) {
        mapTimer -= dt;
        if (mapTimer <= 0) {
            mapTimer = .08;
            drawMap();
        }
    }
};

const update = (dt) => {
    eventCooldown = Math.max(0, eventCooldown - dt);
    invulnerable = Math.max(0, invulnerable - dt);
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
        updatePlayer(dt);
        updateSentinels(dt);
        updateCamera(dt);
        updateAmbient(dt);
    } else if (mode === 'clear') {
        transition -= dt;
        updateCamera(dt);
        updateAmbient(dt);
        if (transition <= 0) {
            if (currentIndex >= LEVELS.length - 1) {
                finishRun(true);
            } else {
                buildLevel(currentIndex + 1);
                mode = 'playing';
                startLevelBanner();
                audio.start();
                updateKeysHud();
            }
        }
    } else if (mode === 'attract') {
        updateCamera(dt);
        updateAmbient(dt);
    } else {
        updateAmbient(dt);
    }
};

/* Loop -------------------------------------------------------------------- */

const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = camera.aspect < .85 ? 58 : 54;
    camera.updateProjectionMatrix();
    minimapVisible = true;
    minimap.classList.toggle('is-hidden', !minimapVisible);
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
    new MutationObserver(() => {
        applyPalette();
        drawMap();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/* Boot -------------------------------------------------------------------- */

applyPalette();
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
    disposeLevel();
    Object.values(geo).forEach((geometry) => geometry.dispose());
    Object.values(mat).forEach((material) => material.dispose());
    minimap.remove();
});
