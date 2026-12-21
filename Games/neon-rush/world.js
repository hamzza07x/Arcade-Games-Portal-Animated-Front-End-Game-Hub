/* ==========================================================================
   NEON RUSH — procedural night city
   Everything visible is built in code. Buildings, rails, props and barriers
   are pooled or instanced; there are no image or model requests. Three.js is
   imported here and never by the arcade hub.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

export const LANES = [-3, 0, 3];
export const SPAWN_Z = -172;

const DESPAWN_Z = 22;
const CITY_LEN = 300;
/* Pool budgets stay under 200 live objects: 10 barriers + 40 orbs + 150 sparks. */
const MAX_BARRIERS = 10;
const MAX_ORBS = 40;
const MAX_PARTICLES = 150;
const ROAD_LENGTH = 320;
const ROAD_Z = -108;
const TAU = Math.PI * 2;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rand = (min, max) => min + Math.random() * (max - min);

function makeCanvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    draw(context, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
}

function makeGlowTexture() {
    return makeCanvasTexture(128, 128, (ctx, width) => {
        const gradient = ctx.createRadialGradient(width / 2, width / 2, 0, width / 2, width / 2, width / 2);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(.18, 'rgba(255,255,255,.9)');
        gradient.addColorStop(.48, 'rgba(255,255,255,.28)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, width);
    });
}

function makeShadowTexture() {
    return makeCanvasTexture(128, 128, (ctx, width) => {
        const gradient = ctx.createRadialGradient(width / 2, width / 2, 0, width / 2, width / 2, width / 2);
        gradient.addColorStop(0, 'rgba(0,0,0,.82)');
        gradient.addColorStop(.55, 'rgba(0,0,0,.42)');
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, width);
    });
}

function makeWindowTexture() {
    const texture = makeCanvasTexture(128, 256, (ctx, width, height) => {
        ctx.fillStyle = '#070912';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(90,120,190,.05)';
        for (let row = 0; row < 16; row += 1) {
            ctx.fillRect(0, row * 16, width, 1);
        }
        const colors = ['#72e9ff', '#ffe8a8', '#c58bff', '#8fb7ff', '#5ff3d0'];
        for (let row = 0; row < 16; row += 1) {
            for (let column = 0; column < 8; column += 1) {
                if (Math.random() < .43) {
                    const color = colors[Math.floor(Math.random() * colors.length)];
                    ctx.globalAlpha = rand(.35, .95);
                    ctx.fillStyle = color;
                    ctx.fillRect(column * 16 + 5, row * 16 + 5, 6, 6);
                }
            }
        }
        ctx.globalAlpha = 1;
    });
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 8);
    return texture;
}

function makeGridTexture() {
    const texture = makeCanvasTexture(256, 256, (ctx, width, height) => {
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(50,215,255,.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(255,65,205,.13)';
        ctx.beginPath();
        ctx.moveTo(width / 2, 0);
        ctx.lineTo(width / 2, height);
        ctx.stroke();
        ctx.fillStyle = 'rgba(80,235,255,.20)';
        ctx.fillRect(0, height - 3, width, 3);
    });
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 42);
    return texture;
}

function makeSignTexture(label, sublabel, accent) {
    return makeCanvasTexture(512, 256, (ctx, width, height) => {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(4,6,16,.82)';
        ctx.fillRect(8, 8, width - 16, height - 16);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 5;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 22;
        ctx.strokeRect(14, 14, width - 28, height - 28);
        ctx.fillStyle = accent;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 68px "Bahnschrift", "Arial Narrow", Arial, sans-serif';
        ctx.fillText(label, width / 2, height / 2 - 18);
        ctx.shadowBlur = 8;
        ctx.font = '600 27px "Cascadia Mono", Consolas, monospace';
        ctx.globalAlpha = .8;
        ctx.fillText(sublabel, width / 2, height / 2 + 54);
    });
}

function makeMoonTexture() {
    return makeCanvasTexture(256, 256, (ctx, width) => {
        const gradient = ctx.createRadialGradient(width / 2, width / 2, 0, width / 2, width / 2, width / 2);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(.18, 'rgba(220,245,255,.95)');
        gradient.addColorStop(.26, 'rgba(160,210,255,.4)');
        gradient.addColorStop(.55, 'rgba(110,120,255,.12)');
        gradient.addColorStop(1, 'rgba(60,40,120,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, width);
    });
}

function makeHorizonTexture() {
    return makeCanvasTexture(512, 128, (ctx, width, height) => {
        const gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width / 2);
        gradient.addColorStop(0, 'rgba(255,255,255,.85)');
        gradient.addColorStop(.28, 'rgba(255,255,255,.35)');
        gradient.addColorStop(.7, 'rgba(255,255,255,.06)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    });
}

function trackMaterialResources(material, materialSet, textures) {
    if (!material) return;
    materialSet.add(material);
    ['map', 'emissiveMap', 'alphaMap', 'bumpMap', 'normalMap'].forEach((key) => {
        if (material[key]?.isTexture) textures.add(material[key]);
    });
}

export async function createWorld(canvas, options = {}) {
    const reducedMotion = Boolean(options.reducedMotion);
    const isMobile = Boolean(options.mobile);
    const signal = options.signal;
    const onProgress = options.onProgress;
    let clockStart = performance.now();
    const textures = new Set();
    const geometrySet = new Set();
    const materialSet = new Set();
    const dummy = new THREE.Object3D();
    const tempColor = new THREE.Color();

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x090720, 34, 188);

    const camera = new THREE.PerspectiveCamera(64, 1, .1, 620);
    camera.position.set(0, 4.9, 10.2);

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false
    });
    renderer.setClearColor(0x03040e, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.45 : 2));

    let disposed = false;
    const disposeResources = () => {
        if (disposed) return;
        disposed = true;
        scene.traverse((object) => {
            if (object.geometry) geometrySet.add(object.geometry);
            if (Array.isArray(object.material)) {
                object.material.forEach((material) => trackMaterialResources(material, materialSet, textures));
            } else if (object.material) {
                trackMaterialResources(object.material, materialSet, textures);
            }
        });
        geometrySet.forEach((geometry) => geometry.dispose());
        textures.forEach((texture) => texture.dispose());
        materialSet.forEach((material) => material.dispose());
        renderer.dispose();
    };
    const yieldBuild = async (status) => {
        if (typeof onProgress === 'function') onProgress(status);
        await new Promise((resolve) => window.setTimeout(resolve, 0));
        if (signal?.aborted) {
            disposeResources();
            const error = new Error('World setup was cancelled.');
            error.name = 'AbortError';
            throw error;
        }
    };

    try {
        await yieldBuild('Opening the night circuit…');

    const glowTexture = makeGlowTexture();
    const shadowTexture = makeShadowTexture();
    const windowTexture = makeWindowTexture();
    const gridTexture = makeGridTexture();
    const moonTexture = makeMoonTexture();
    const horizonTexture = makeHorizonTexture();
    [glowTexture, shadowTexture, windowTexture, gridTexture, moonTexture, horizonTexture].forEach((texture) => textures.add(texture));

    /* ---------------------------------------------------------------------
       Sky, stars and horizon
       --------------------------------------------------------------------- */

    const skyGeometry = new THREE.SphereGeometry(430, 24, 14);
    const skyMaterial = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
            topColor: { value: new THREE.Color(0x02030c) },
            midColor: { value: new THREE.Color(0x0b0a2c) },
            horizonColor: { value: new THREE.Color(0x4a1763) },
            bottomColor: { value: new THREE.Color(0x05030f) }
        },
        vertexShader: `
            varying vec3 vLocal;
            void main() {
                vLocal = normalize(position);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 midColor;
            uniform vec3 horizonColor;
            uniform vec3 bottomColor;
            varying vec3 vLocal;
            void main() {
                float h = vLocal.y;
                vec3 color = mix(horizonColor, midColor, smoothstep(0.01, 0.24, h));
                color = mix(color, topColor, smoothstep(0.2, 0.72, h));
                color = mix(bottomColor, color, smoothstep(-0.28, 0.015, h));
                float band = exp(-abs(h - 0.025) * 22.0);
                color += vec3(0.20, 0.02, 0.16) * band;
                float sideGlow = exp(-abs(vLocal.x + 0.35) * 3.4) * exp(-abs(h - 0.06) * 13.0);
                color += vec3(0.05, 0.16, 0.20) * sideGlow;
                gl_FragColor = vec4(color, 1.0);
            }
        `
    });
    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    sky.frustumCulled = false;
    scene.add(sky);

    const starCount = isMobile ? 260 : 440;
    const starPositions = new Float32Array(starCount * 3);
    for (let index = 0; index < starCount; index += 1) {
        const radius = rand(260, 390);
        const theta = rand(0, TAU);
        const height = rand(.05, 1);
        const horizontal = Math.sqrt(1 - height * height);
        starPositions[index * 3] = Math.cos(theta) * horizontal * radius;
        starPositions[index * 3 + 1] = height * radius + 20;
        starPositions[index * 3 + 2] = Math.sin(theta) * horizontal * radius;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
        color: 0xcfeaff,
        size: isMobile ? 1.4 : 1.8,
        transparent: true,
        opacity: .62,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        sizeAttenuation: true
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    stars.frustumCulled = false;
    scene.add(stars);

    const moonMaterial = new THREE.SpriteMaterial({
        map: moonTexture,
        color: 0xe8f6ff,
        transparent: true,
        opacity: .9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
    });
    const moon = new THREE.Sprite(moonMaterial);
    moon.position.set(-88, 96, -300);
    moon.scale.set(86, 86, 1);
    scene.add(moon);

    const moonHaloMaterial = moonMaterial.clone();
    moonHaloMaterial.opacity = .22;
    moonHaloMaterial.map = glowTexture;
    materialSet.add(moonHaloMaterial);
    textures.add(glowTexture);
    const moonHalo = new THREE.Sprite(moonHaloMaterial);
    moonHalo.position.set(-88, 96, -306);
    moonHalo.scale.set(240, 240, 1);
    scene.add(moonHalo);

    const horizonMaterial = new THREE.SpriteMaterial({
        map: horizonTexture,
        color: 0xb23bff,
        transparent: true,
        opacity: .34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
    });
    const horizon = new THREE.Sprite(horizonMaterial);
    horizon.position.set(0, 26, -270);
    horizon.scale.set(360, 160, 1);
    scene.add(horizon);

    await yieldBuild('Painting the horizon…');

    /* ---------------------------------------------------------------------
       Lights
       --------------------------------------------------------------------- */

    const hemisphere = new THREE.HemisphereLight(0x6f7dff, 0x160a27, 1.15);
    scene.add(hemisphere);

    const keyLight = new THREE.DirectionalLight(0x9bcfff, 1.05);
    keyLight.position.set(10, 28, 14);
    scene.add(keyLight);

    const magentaLight = new THREE.PointLight(0xff2fa8, 28, 34, 2);
    magentaLight.position.set(-5.5, 2.4, -2);
    scene.add(magentaLight);

    const cyanLight = new THREE.PointLight(0x2fe8ff, 30, 36, 2);
    cyanLight.position.set(5.5, 2.2, 2);
    scene.add(cyanLight);

    /* ---------------------------------------------------------------------
       Road
       --------------------------------------------------------------------- */

    const roadBaseGeometry = new THREE.BoxGeometry(13.4, .42, ROAD_LENGTH);
    const roadBaseMaterial = new THREE.MeshStandardMaterial({
        color: 0x060811,
        roughness: .38,
        metalness: .68
    });
    const roadBase = new THREE.Mesh(roadBaseGeometry, roadBaseMaterial);
    roadBase.position.set(0, -.22, ROAD_Z);
    scene.add(roadBase);

    const roadGridGeometry = new THREE.PlaneGeometry(13.1, ROAD_LENGTH);
    const roadGridMaterial = new THREE.MeshBasicMaterial({
        map: gridTexture,
        transparent: true,
        opacity: .32,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
    });
    const roadGrid = new THREE.Mesh(roadGridGeometry, roadGridMaterial);
    roadGrid.rotation.x = -Math.PI / 2;
    roadGrid.position.set(0, .014, ROAD_Z);
    scene.add(roadGrid);

    const railBodyMaterial = new THREE.MeshStandardMaterial({ color: 0x0a1220, roughness: .34, metalness: .8 });
    const railNeonMaterial = new THREE.MeshBasicMaterial({ color: 0x47f3ff, toneMapped: false });
    const railGlowMaterial = new THREE.MeshBasicMaterial({
        color: 0x2ee6ff,
        transparent: true,
        opacity: .16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    });
    [-1, 1].forEach((side) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(.34, .42, ROAD_LENGTH), railBodyMaterial);
        rail.position.set(side * 6.62, .12, ROAD_Z);
        scene.add(rail);
        const neon = new THREE.Mesh(new THREE.BoxGeometry(.1, .08, ROAD_LENGTH), railNeonMaterial);
        neon.position.set(side * 6.62, .36, ROAD_Z);
        scene.add(neon);
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(.7, ROAD_LENGTH), railGlowMaterial);
        glow.rotation.x = -Math.PI / 2;
        glow.position.set(side * 6.35, .018, ROAD_Z);
        scene.add(glow);
    });

    const dashGeometry = new THREE.BoxGeometry(.12, .018, 2.6);
    const dashMaterial = new THREE.MeshBasicMaterial({ color: 0x9d66ff, toneMapped: false, transparent: true, opacity: .8 });
    const dashCount = 27;
    const dashes = new THREE.InstancedMesh(dashGeometry, dashMaterial, dashCount * 2);
    dashes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    dashes.frustumCulled = false;
    scene.add(dashes);
    const dashData = [];
    for (let row = 0; row < dashCount; row += 1) {
        for (let line = 0; line < 2; line += 1) {
            dashData.push({
                x: line === 0 ? -1.55 : 1.55,
                z: 36 - row * 11
            });
        }
    }

    await yieldBuild('Marking the road…');

    /* ---------------------------------------------------------------------
       City
       --------------------------------------------------------------------- */

    const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
    buildingGeometry.translate(0, .5, 0);
    const roofGeometry = new THREE.BoxGeometry(1, 1, 1);
    roofGeometry.translate(0, .5, 0);

    const buildingMaterial = new THREE.MeshStandardMaterial({
        map: windowTexture,
        emissiveMap: windowTexture,
        emissive: 0x819cff,
        emissiveIntensity: 1.35,
        color: 0x2b3552,
        roughness: .82,
        metalness: .28
    });
    const roofMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: .92 });

    const buildingDefs = [];
    for (const side of [-1, 1]) {
        for (let row = 0; row < 2; row += 1) {
            let z = 34 - Math.random() * 8;
            while (z > -CITY_LEN) {
                const depth = rand(row === 0 ? 5 : 7, row === 0 ? 9 : 13);
                const width = rand(row === 0 ? 4 : 5.5, row === 0 ? 7 : 10);
                const height = row === 0 ? rand(7, 21) : rand(17, 46);
                const x = side * (row === 0 ? rand(10.8, 16) : rand(21, 35));
                buildingDefs.push({
                    x,
                    z,
                    width,
                    height,
                    depth,
                    side,
                    row,
                    neon: Math.random()
                });
                z -= depth + rand(2, 7);
            }
        }
    }

    const buildings = new THREE.InstancedMesh(buildingGeometry, buildingMaterial, buildingDefs.length);
    buildings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    buildings.frustumCulled = false;
    scene.add(buildings);
    const roofCaps = new THREE.InstancedMesh(roofGeometry, roofMaterial, buildingDefs.length);
    roofCaps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    roofCaps.frustumCulled = false;
    scene.add(roofCaps);

    const buildingPalette = [0x6d7bff, 0x8d70ff, 0x627390, 0xa173c9, 0x62a1c7, 0x8868b7];
    buildingDefs.forEach((building, index) => {
        tempColor.setHex(buildingPalette[index % buildingPalette.length]);
        buildings.setColorAt(index, tempColor);
        tempColor.setHex(building.neon > .55 ? (building.neon > .8 ? 0xff54c8 : 0x3ce8ff) : 0x3554a8);
        roofCaps.setColorAt(index, tempColor);
    });
    if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
    if (roofCaps.instanceColor) roofCaps.instanceColor.needsUpdate = true;

    const antennaCount = Math.floor(buildingDefs.length * .28);
    const antennaGeometry = new THREE.CylinderGeometry(.05, .09, 1, 5);
    antennaGeometry.translate(0, .5, 0);
    const antennaMaterial = new THREE.MeshBasicMaterial({ color: 0xff86de, transparent: true, opacity: .56, toneMapped: false });
    const antennas = new THREE.InstancedMesh(antennaGeometry, antennaMaterial, antennaCount);
    antennas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    antennas.frustumCulled = false;
    scene.add(antennas);
    const antennaDefs = [];
    for (let index = 0; index < antennaCount; index += 1) {
        const building = buildingDefs[Math.floor(Math.random() * buildingDefs.length)];
        antennaDefs.push({
            building,
            offsetX: rand(-building.width * .25, building.width * .25),
            offsetZ: rand(-building.depth * .25, building.depth * .25),
            height: rand(2.5, 7)
        });
    }

    const treeCount = isMobile ? 24 : 36;
    const treeGeometry = new THREE.ConeGeometry(1, 1, 5);
    treeGeometry.translate(0, .5, 0);
    const treeMaterial = new THREE.MeshStandardMaterial({
        color: 0x0c2530,
        emissive: 0x0d6d79,
        emissiveIntensity: .5,
        roughness: .8,
        flatShading: true
    });
    const trees = new THREE.InstancedMesh(treeGeometry, treeMaterial, treeCount);
    trees.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    trees.frustumCulled = false;
    scene.add(trees);
    const treeDefs = Array.from({ length: treeCount }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        return {
            x: side * rand(8.1, 9.9),
            z: 24 - index * rand(9, 15),
            width: rand(.7, 1.35),
            height: rand(2.4, 5.2)
        };
    });
    treeDefs.forEach((tree, index) => {
        tempColor.setHSL(.48 + Math.random() * .08, .55, .36);
        trees.setColorAt(index, tempColor);
    });
    if (trees.instanceColor) trees.instanceColor.needsUpdate = true;

    const rockCount = isMobile ? 18 : 28;
    const rockGeometry = new THREE.IcosahedronGeometry(1, 0);
    const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0x211a38,
        emissive: 0x3f1b68,
        emissiveIntensity: .25,
        roughness: .85,
        flatShading: true
    });
    const rocks = new THREE.InstancedMesh(rockGeometry, rockMaterial, rockCount);
    rocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    rocks.frustumCulled = false;
    scene.add(rocks);
    const rockDefs = Array.from({ length: rockCount }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        return {
            x: side * rand(7.3, 9.4),
            z: 20 - index * rand(12, 19),
            scale: rand(.35, 1.05)
        };
    });
    rockDefs.forEach((rock, index) => {
        tempColor.setHSL(.72 + Math.random() * .08, .32, .22);
        rocks.setColorAt(index, tempColor);
    });
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;

    await yieldBuild('Raising the city…');

    /* ---------------------------------------------------------------------
       Streetlights
       --------------------------------------------------------------------- */

    const lightCount = isMobile ? 14 : 22;
    const poleGeometry = new THREE.CylinderGeometry(.055, .085, 1, 6);
    poleGeometry.translate(0, .5, 0);
    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x0a1320, roughness: .42, metalness: .8 });
    const poles = new THREE.InstancedMesh(poleGeometry, poleMaterial, lightCount);
    poles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    poles.frustumCulled = false;
    scene.add(poles);

    const armGeometry = new THREE.BoxGeometry(2.1, .08, .1);
    const arms = new THREE.InstancedMesh(armGeometry, poleMaterial, lightCount);
    arms.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    arms.frustumCulled = false;
    scene.add(arms);

    const lampGeometry = new THREE.BoxGeometry(.52, .12, .2);
    const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xbdffff, toneMapped: false });
    const lamps = new THREE.InstancedMesh(lampGeometry, lampMaterial, lightCount);
    lamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    lamps.frustumCulled = false;
    scene.add(lamps);

    const haloGeometry = new THREE.SphereGeometry(.38, 8, 6);
    const haloMaterial = new THREE.MeshBasicMaterial({
        color: 0x46ecff,
        transparent: true,
        opacity: .17,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    });
    const lampHalos = new THREE.InstancedMesh(haloGeometry, haloMaterial, lightCount);
    lampHalos.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    lampHalos.frustumCulled = false;
    scene.add(lampHalos);

    const lightDefs = Array.from({ length: lightCount }, (_, index) => {
        const side = index % 2 === 0 ? -1 : 1;
        return {
            side,
            x: side * 7.65,
            z: 28 - Math.floor(index / 2) * 26
        };
    });

    await yieldBuild('Switching on the streetlights…');

    /* ---------------------------------------------------------------------
       Neon signs
       --------------------------------------------------------------------- */

    const signMaterialBase = new THREE.MeshStandardMaterial({ color: 0x080b16, roughness: .45, metalness: .6 });
    const signDefs = [
        { text: 'NEON', sub: 'RUSH // NIGHT CIRCUIT', accent: '#48f4ff', side: -1, z: -14, y: 7.2 },
        { text: 'SYNTH', sub: 'SECTOR 03', accent: '#ff53d4', side: 1, z: -42, y: 9.4 },
        { text: 'HYPER', sub: 'DRIVE OPEN', accent: '#48f4ff', side: -1, z: -78, y: 8.2 },
        { text: 'ORBS', sub: 'COLLECT ENERGY', accent: '#a577ff', side: 1, z: -118, y: 6.6 },
        { text: 'NIGHT', sub: 'CITY NEVER SLEEPS', accent: '#ff53d4', side: -1, z: -158, y: 10.4 },
        { text: 'VELOCITY', sub: 'NO BRAKES', accent: '#48f4ff', side: 1, z: -198, y: 8.6 }
    ];
    const signGroups = signDefs.map((sign) => {
        const texture = makeSignTexture(sign.text, sign.sub, sign.accent);
        textures.add(texture);
        const group = new THREE.Group();
        const panel = new THREE.Mesh(
            new THREE.PlaneGeometry(3.5, 1.75),
            new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, depthWrite: false })
        );
        panel.position.z = .09;
        group.add(panel);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(3.85, 2.05, .14), signMaterialBase);
        frame.position.z = -.04;
        group.add(frame);
        group.position.set(sign.side * rand(9.2, 10.6), sign.y, sign.z);
        group.rotation.y = sign.side * -.33;
        group.userData.baseZ = sign.z;
        scene.add(group);
        return group;
    });

    await yieldBuild('Finishing the neon signs…');

    /* ---------------------------------------------------------------------
       Hover-bike
       --------------------------------------------------------------------- */

    const ship = new THREE.Group();
    ship.position.set(0, 1.02, 0);
    scene.add(ship);

    const hullMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a1a29,
        metalness: .92,
        roughness: .26,
        emissive: 0x06384a,
        emissiveIntensity: .52
    });
    const accentMaterial = new THREE.MeshBasicMaterial({ color: 0x55f5ff, toneMapped: false });
    const magentaMaterial = new THREE.MeshBasicMaterial({ color: 0xff3cc8, toneMapped: false });
    const canopyMaterial = new THREE.MeshStandardMaterial({
        color: 0x7cecff,
        emissive: 0x1ea8c5,
        emissiveIntensity: .7,
        metalness: .35,
        roughness: .08,
        transparent: true,
        opacity: .42,
        side: THREE.DoubleSide
    });

    const fuselageGeometry = new THREE.CapsuleGeometry(.4, 1.25, 4, 8);
    fuselageGeometry.rotateX(Math.PI / 2);
    const fuselage = new THREE.Mesh(fuselageGeometry, hullMaterial);
    fuselage.scale.set(1.25, 1, 1);
    ship.add(fuselage);

    const noseGeometry = new THREE.ConeGeometry(.44, 1.1, 4);
    noseGeometry.rotateX(-Math.PI / 2);
    const nose = new THREE.Mesh(noseGeometry, hullMaterial);
    nose.position.z = -1.05;
    nose.rotation.z = Math.PI / 4;
    ship.add(nose);

    const canopyGeometry = new THREE.SphereGeometry(.34, 12, 8);
    const canopy = new THREE.Mesh(canopyGeometry, canopyMaterial);
    canopy.scale.set(1, .62, 1.72);
    canopy.position.set(0, .27, -.25);
    ship.add(canopy);

    const wingGeometry = new THREE.BoxGeometry(1.55, .08, .58);
    for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(wingGeometry, hullMaterial);
        wing.position.set(side * .78, -.04, .34);
        wing.rotation.z = side * -.16;
        wing.rotation.y = side * .2;
        ship.add(wing);

        const wingEdge = new THREE.Mesh(new THREE.BoxGeometry(1.48, .045, .07), side === -1 ? accentMaterial : magentaMaterial);
        wingEdge.position.set(side * .8, .015, .12);
        wingEdge.rotation.z = side * -.16;
        wingEdge.rotation.y = side * .2;
        ship.add(wingEdge);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(.08, .4, .7), hullMaterial);
        fin.position.set(side * .33, .23, .86);
        fin.rotation.z = side * .32;
        ship.add(fin);

        const engine = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, .72, 6), hullMaterial);
        engine.rotation.x = Math.PI / 2;
        engine.position.set(side * .37, -.12, .9);
        ship.add(engine);

        const ring = new THREE.Mesh(new THREE.TorusGeometry(.19, .035, 6, 12), accentMaterial);
        ring.position.set(side * .37, -.12, 1.27);
        ship.add(ring);

        const flameGeometry = new THREE.ConeGeometry(.14, .9, 6);
        flameGeometry.rotateX(Math.PI / 2);
        const flame = new THREE.Mesh(flameGeometry, new THREE.MeshBasicMaterial({
            color: 0x58f8ff,
            transparent: true,
            opacity: .5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false
        }));
        flame.position.set(side * .37, -.12, 1.72);
        ship.add(flame);
        flame.userData.baseZ = 1.72;

        const tipLight = new THREE.Mesh(new THREE.SphereGeometry(.055, 6, 4), side === -1 ? magentaMaterial : accentMaterial);
        tipLight.position.set(side * 1.5, .02, .4);
        ship.add(tipLight);
    }

    const strip = new THREE.Mesh(new THREE.BoxGeometry(.06, .05, 2.1), accentMaterial);
    strip.position.set(0, .12, .06);
    ship.add(strip);

    const underGlowMaterial = new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: 0x31e6ff,
        transparent: true,
        opacity: .38,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    });
    const underGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.5), underGlowMaterial);
    underGlow.rotation.x = -Math.PI / 2;
    underGlow.position.set(0, -.97, .2);
    ship.add(underGlow);

    const shadowMaterial = new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        opacity: .46,
        depthWrite: false,
        toneMapped: false
    });
    const shipShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 4.1), shadowMaterial);
    shipShadow.rotation.x = -Math.PI / 2;
    shipShadow.position.set(0, -.985, .1);
    ship.add(shipShadow);

    const shieldGeometry = new THREE.SphereGeometry(1.7, 14, 10);
    const shieldMaterial = new THREE.MeshBasicMaterial({
        color: 0x58f6ff,
        transparent: true,
        opacity: .12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        wireframe: true,
        toneMapped: false
    });
    const shield = new THREE.Mesh(shieldGeometry, shieldMaterial);
    shield.position.y = .05;
    shield.visible = false;
    ship.add(shield);

    const flames = ship.children.filter((child) => child.userData.baseZ !== undefined);

    await yieldBuild('Preparing the hover-cycle…');

    /* ---------------------------------------------------------------------
       Particles
       --------------------------------------------------------------------- */

    const particleCount = isMobile ? 110 : MAX_PARTICLES;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    const particleMaterial = new THREE.PointsMaterial({
        size: isMobile ? .34 : .4,
        map: glowTexture,
        vertexColors: true,
        transparent: true,
        opacity: .95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        sizeAttenuation: true
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particles.frustumCulled = false;
    scene.add(particles);
    const particleData = Array.from({ length: particleCount }, () => ({
        life: 0,
        maxLife: 1,
        x: 0,
        y: -40,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        color: new THREE.Color(0, 0, 0)
    }));
    let particleCursor = 0;

    /* ---------------------------------------------------------------------
       Speed streaks
       --------------------------------------------------------------------- */

    const streakCount = isMobile ? 32 : 52;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakGeometry = new THREE.BufferGeometry();
    streakGeometry.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
    const streakMaterial = new THREE.LineBasicMaterial({
        color: 0x8bf8ff,
        transparent: true,
        opacity: .2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    });
    const streaks = new THREE.LineSegments(streakGeometry, streakMaterial);
    streaks.frustumCulled = false;
    scene.add(streaks);
    const streakData = Array.from({ length: streakCount }, () => ({
        x: (Math.random() < .5 ? -1 : 1) * rand(7.4, 19),
        y: rand(.5, 8.5),
        z: rand(-210, 20),
        length: rand(3, 12)
    }));

    await yieldBuild('Loading the race effects…');

    /* ---------------------------------------------------------------------
       Barrier pool
       --------------------------------------------------------------------- */

    const barrierFrameMaterial = new THREE.MeshStandardMaterial({ color: 0x101124, roughness: .42, metalness: .8 });
    const barrierPanelMaterial = new THREE.MeshBasicMaterial({
        color: 0xff2e9f,
        transparent: true,
        opacity: .56,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false
    });
    const barrierEdgeMaterial = new THREE.MeshBasicMaterial({ color: 0xff7bdd, toneMapped: false });
    const barrierTopMaterial = new THREE.MeshBasicMaterial({ color: 0xffb15c, toneMapped: false });

    /* One geometry per barrier part, reused by the whole pool. */
    const barrierBaseGeometry = new THREE.BoxGeometry(2.15, .16, .76);
    const barrierPanelGeometry = new THREE.BoxGeometry(1.72, 1.16, .1);
    const barrierPylonGeometry = new THREE.BoxGeometry(.13, 1.82, .13);
    const barrierTopGeometry = new THREE.BoxGeometry(2.15, .12, .18);
    const barrierWarningGeometry = new THREE.SphereGeometry(.09, 6, 4);

    const barrierPool = [];
    for (let index = 0; index < MAX_BARRIERS; index += 1) {
        const group = new THREE.Group();
        const base = new THREE.Mesh(barrierBaseGeometry, barrierFrameMaterial);
        base.position.y = .06;
        group.add(base);

        const panel = new THREE.Mesh(barrierPanelGeometry, barrierPanelMaterial);
        panel.position.y = .8;
        group.add(panel);

        for (const side of [-1, 1]) {
            const pylon = new THREE.Mesh(barrierPylonGeometry, barrierEdgeMaterial);
            pylon.position.set(side * .98, .91, 0);
            group.add(pylon);
        }

        const top = new THREE.Mesh(barrierTopGeometry, barrierTopMaterial);
        top.position.y = 1.84;
        group.add(top);

        const warning = new THREE.Mesh(barrierWarningGeometry, barrierTopMaterial);
        warning.position.set(0, 1.98, 0);
        group.add(warning);

        group.visible = false;
        scene.add(group);
        barrierPool.push({
            group,
            panel,
            active: false,
            x: 0,
            z: SPAWN_Z,
            prevZ: SPAWN_Z,
            halfW: 1.06,
            halfD: .48,
            passed: false
        });
    }

    await yieldBuild('Building the traffic barriers…');

    /* ---------------------------------------------------------------------
       Orb pool
       --------------------------------------------------------------------- */

    const orbCoreGeometry = new THREE.IcosahedronGeometry(.32, 0);
    const orbCoreMaterial = new THREE.MeshStandardMaterial({
        color: 0x6cfbff,
        emissive: 0x2ce6ff,
        emissiveIntensity: 2.1,
        roughness: .22,
        metalness: .25,
        flatShading: true
    });
    const orbCore = new THREE.InstancedMesh(orbCoreGeometry, orbCoreMaterial, MAX_ORBS);
    orbCore.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    orbCore.frustumCulled = false;
    scene.add(orbCore);

    const orbHaloMaterial = new THREE.MeshBasicMaterial({
        color: 0x41f5ff,
        transparent: true,
        opacity: .15,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false
    });
    const orbHalo = new THREE.InstancedMesh(new THREE.SphereGeometry(.78, 9, 7), orbHaloMaterial, MAX_ORBS);
    orbHalo.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    orbHalo.frustumCulled = false;
    scene.add(orbHalo);

    const orbHeartMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const orbHeart = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.13, 0), orbHeartMaterial, MAX_ORBS);
    orbHeart.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    orbHeart.frustumCulled = false;
    scene.add(orbHeart);

    const orbData = Array.from({ length: MAX_ORBS }, () => ({
        active: false,
        x: 0,
        z: 0,
        prevZ: 0,
        phase: 0
    }));
    for (let index = 0; index < MAX_ORBS; index += 1) {
        tempColor.setHSL(.52 + (index % 5) * .01, .85, .55);
        if (orbCore.setColorAt) orbCore.setColorAt(index, tempColor);
    }
    if (orbCore.instanceColor) orbCore.instanceColor.needsUpdate = true;

    await yieldBuild('Placing the energy orbs…');

    /* ---------------------------------------------------------------------
       Runtime state
       --------------------------------------------------------------------- */

    const camBase = new THREE.Vector3(0, 4.9, 10.2);
    const lookBase = new THREE.Vector3(0, 1.2, -16);
    const desiredCam = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const shakeOffset = new THREE.Vector3();
    let shake = 0;
    let time = 0;
    let currentSpeed = 0;
    let targetFov = 64;

    const updateInstanceMatrix = (mesh, index, x, y, z, sx, sy, sz, rotationY = 0, rotationX = 0) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(rotationX, rotationY, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
    };

    const moveIntoView = (data, dz) => {
        data.z += dz;
        if (data.z > 42) data.z -= CITY_LEN + 70;
    };

    /* ---------------------------------------------------------------------
       Public pool helpers
       --------------------------------------------------------------------- */

    const spawnBarrier = (lane) => {
        const slot = barrierPool.find((entry) => !entry.active);
        if (!slot) return null;
        slot.active = true;
        slot.passed = false;
        slot.x = LANES[lane] ?? 0;
        slot.z = SPAWN_Z;
        slot.prevZ = SPAWN_Z;
        slot.group.position.set(slot.x, 0, SPAWN_Z);
        slot.group.scale.set(1, rand(.9, 1.14), 1);
        slot.group.visible = true;
        return slot;
    };

    const spawnOrb = (lane, z = SPAWN_Z + 14) => {
        const slot = orbData.find((entry) => !entry.active);
        if (!slot) return null;
        slot.active = true;
        slot.x = LANES[lane] ?? 0;
        slot.z = z;
        slot.prevZ = z;
        slot.phase = Math.random() * TAU;
        return slot;
    };

    const spawnOrbTrail = (lane, count = 4, startOffset = 14, spacing = 5) => {
        const trail = [];
        for (let index = 0; index < count; index += 1) {
            const orb = spawnOrb(lane, SPAWN_Z + startOffset + index * spacing);
            if (orb) trail.push(orb);
        }
        return trail;
    };

    const deactivateOrb = (orb) => {
        if (!orb) return;
        orb.active = false;
    };

    const clearHazards = () => {
        barrierPool.forEach((entry) => {
            entry.active = false;
            entry.group.visible = false;
        });
    };

    const clearOrbs = () => {
        orbData.forEach((orb) => {
            orb.active = false;
        });
    };

    const clearAll = () => {
        clearHazards();
        clearOrbs();
    };

    /* ---------------------------------------------------------------------
       Effects
       --------------------------------------------------------------------- */

    const spawnBurst = (position, colors, count = 16, power = 3, upward = 1) => {
        const palette = colors.map((color) => new THREE.Color(color));
        for (let index = 0; index < count; index += 1) {
            const slotIndex = particleCursor % particleCount;
            particleCursor += 1;
            const particle = particleData[slotIndex];
            const color = palette[index % palette.length];
            particle.life = rand(.35, .95);
            particle.maxLife = particle.life;
            particle.x = position.x + rand(-.22, .22);
            particle.y = position.y + rand(-.18, .18);
            particle.z = position.z + rand(-.2, .2);
            const angle = rand(0, TAU);
            const spread = rand(.6, 1.6) * power;
            particle.vx = Math.cos(angle) * spread;
            particle.vy = rand(.3, 1.4) * power * upward;
            particle.vz = Math.sin(angle) * spread;
            particle.color.copy(color);
        }
    };

    const pickupBurst = (orb) => {
        spawnBurst({ x: orb.x, y: 1.25, z: orb.z }, [0x8ffbff, 0xffffff, 0x47f0ff], isMobile ? 9 : 14, 2.1, .6);
    };

    const hitBurst = (x, z) => {
        spawnBurst({ x, y: 1.05, z }, [0xff2f9e, 0xff9b5c, 0xffffff, 0xff49d8], isMobile ? 16 : 24, 3.4, 1.1);
        addShake(.75);
    };

    const confetti = () => {
        const colors = [0x47f5ff, 0xff3fc8, 0xffd166, 0x9b7bff, 0xffffff];
        for (let index = 0; index < 3; index += 1) {
            spawnBurst(
                { x: rand(-4, 4), y: rand(2, 6), z: rand(-18, -3) },
                colors,
                isMobile ? 16 : 26,
                4.2,
                1.4
            );
        }
    };

    const addShake = (amount) => {
        if (reducedMotion) return;
        shake = Math.min(1.3, shake + amount);
    };

    /* ---------------------------------------------------------------------
       Per-frame helpers
       --------------------------------------------------------------------- */

    const updateParticles = (dt) => {
        let changed = false;
        for (let index = 0; index < particleData.length; index += 1) {
            const particle = particleData[index];
            const offset = index * 3;
            if (particle.life <= 0) {
                if (particleColors[offset] !== 0 || particleColors[offset + 1] !== 0 || particleColors[offset + 2] !== 0) {
                    particleColors[offset] = 0;
                    particleColors[offset + 1] = 0;
                    particleColors[offset + 2] = 0;
                    changed = true;
                }
                continue;
            }
            particle.life -= dt;
            if (particle.life <= 0) {
                particleColors[offset] = 0;
                particleColors[offset + 1] = 0;
                particleColors[offset + 2] = 0;
                changed = true;
                continue;
            }
            particle.vy -= 3.1 * dt;
            particle.x += particle.vx * dt;
            particle.y += particle.vy * dt;
            particle.z += particle.vz * dt;
            particlePositions[offset] = particle.x;
            particlePositions[offset + 1] = particle.y;
            particlePositions[offset + 2] = particle.z;
            const fade = Math.min(1, particle.life / particle.maxLife);
            particleColors[offset] = particle.color.r * fade;
            particleColors[offset + 1] = particle.color.g * fade;
            particleColors[offset + 2] = particle.color.b * fade;
            changed = true;
        }
        if (changed) {
            particleGeometry.attributes.position.needsUpdate = true;
            particleGeometry.attributes.color.needsUpdate = true;
        }
    };

    const updateOrbVisuals = () => {
        const orbTime = time;
        for (let index = 0; index < orbData.length; index += 1) {
            const orb = orbData[index];
            if (!orb.active) {
                updateInstanceMatrix(orbCore, index, 0, -50, 0, 0, 0, 0);
                updateInstanceMatrix(orbHalo, index, 0, -50, 0, 0, 0, 0);
                updateInstanceMatrix(orbHeart, index, 0, -50, 0, 0, 0, 0);
                continue;
            }
            const bob = Math.sin(orbTime * 2.2 + orb.phase) * .12;
            const spin = orbTime * 2 + orb.phase;
            const scale = 1 + Math.sin(orbTime * 5 + orb.phase) * .05;
            updateInstanceMatrix(orbCore, index, orb.x, 1.24 + bob, orb.z, scale, scale, scale, spin, spin * .4);
            updateInstanceMatrix(orbHalo, index, orb.x, 1.24 + bob, orb.z, 1, 1, 1);
            updateInstanceMatrix(orbHeart, index, orb.x, 1.24 + bob, orb.z, 1, 1, 1, -spin, 0);
        }
        orbCore.instanceMatrix.needsUpdate = true;
        orbHalo.instanceMatrix.needsUpdate = true;
        orbHeart.instanceMatrix.needsUpdate = true;
    };

    const updateBarriers = (dt) => {
        const dz = currentSpeed * dt;
        barrierPool.forEach((barrier) => {
            if (!barrier.active) return;
            barrier.prevZ = barrier.z;
            barrier.z += dz;
            barrier.group.position.z = barrier.z;
            if (barrier.z > DESPAWN_Z) {
                barrier.active = false;
                barrier.group.visible = false;
            }
        });
    };

    const updateOrbs = (dt) => {
        const dz = currentSpeed * dt;
        orbData.forEach((orb) => {
            if (!orb.active) return;
            orb.prevZ = orb.z;
            orb.z += dz;
            if (orb.z > DESPAWN_Z) orb.active = false;
        });
    };

    /* ---------------------------------------------------------------------
       Main update
       --------------------------------------------------------------------- */

    const advance = (dt, view = {}) => {
        const {
            state = 'attract',
            speed = 16,
            playerX = 0,
            steer = 0,
            invulnerable = false,
            throttle = 0
        } = view;
        time += dt;
        currentSpeed = speed;
        const dz = speed * dt;
        const speedFactor = clamp((speed - 22) / 44, 0, 1);

        /* Road movement */
        gridTexture.offset.y -= dz * .0155;
        dashData.forEach((dash, index) => {
            dash.z += dz;
            if (dash.z > 42) dash.z -= ROAD_LENGTH - 10;
            updateInstanceMatrix(dashes, index, dash.x, .018, dash.z, 1, 1, 1);
        });
        dashes.instanceMatrix.needsUpdate = true;

        /* City movement */
        buildingDefs.forEach((building, index) => {
            moveIntoView(building, dz);
            updateInstanceMatrix(buildings, index, building.x, 0, building.z, building.width, building.height, building.depth);
            updateInstanceMatrix(roofCaps, index, building.x, building.height + .02, building.z, building.width + .26, .18, building.depth + .26);
        });
        buildings.instanceMatrix.needsUpdate = true;
        roofCaps.instanceMatrix.needsUpdate = true;

        antennaDefs.forEach((antenna, index) => {
            updateInstanceMatrix(
                antennas,
                index,
                antenna.building.x + antenna.offsetX,
                antenna.building.height,
                antenna.building.z + antenna.offsetZ,
                1,
                antenna.height,
                1
            );
        });
        antennas.instanceMatrix.needsUpdate = true;

        treeDefs.forEach((tree, index) => {
            moveIntoView(tree, dz);
            updateInstanceMatrix(trees, index, tree.x, 0, tree.z, tree.width, tree.height, tree.width);
        });
        trees.instanceMatrix.needsUpdate = true;

        rockDefs.forEach((rock, index) => {
            moveIntoView(rock, dz);
            updateInstanceMatrix(rocks, index, rock.x, rock.scale * .38, rock.z, rock.scale, rock.scale * .8, rock.scale, time * .06 + index);
        });
        rocks.instanceMatrix.needsUpdate = true;

        lightDefs.forEach((light, index) => {
            moveIntoView(light, dz);
            updateInstanceMatrix(poles, index, light.x, 0, light.z, 1, 5.8, 1);
            updateInstanceMatrix(arms, index, light.side * 6.62, 5.72, light.z, 1, 1, 1);
            updateInstanceMatrix(lamps, index, light.side * 5.64, 5.66, light.z, 1, 1, 1);
            updateInstanceMatrix(lampHalos, index, light.side * 5.64, 5.66, light.z, 1, 1, 1);
        });
        poles.instanceMatrix.needsUpdate = true;
        arms.instanceMatrix.needsUpdate = true;
        lamps.instanceMatrix.needsUpdate = true;
        lampHalos.instanceMatrix.needsUpdate = true;

        signGroups.forEach((group) => {
            group.position.z += dz;
            if (group.position.z > 46) group.position.z -= CITY_LEN + 32;
        });

        /* Speed streaks */
        const streakSpeed = dz * 1.8;
        streakData.forEach((streak, index) => {
            streak.z += streakSpeed;
            if (streak.z > 18) {
                streak.z = rand(-220, -60);
                streak.x = (Math.random() < .5 ? -1 : 1) * rand(7.4, 19);
                streak.y = rand(.5, 8.5);
                streak.length = rand(3, 12);
            }
            const length = streak.length * (1 + speedFactor * 2.4);
            const offset = index * 6;
            streakPositions[offset] = streak.x;
            streakPositions[offset + 1] = streak.y;
            streakPositions[offset + 2] = streak.z - length;
            streakPositions[offset + 3] = streak.x;
            streakPositions[offset + 4] = streak.y;
            streakPositions[offset + 5] = streak.z;
        });
        streakGeometry.attributes.position.needsUpdate = true;
        streakMaterial.opacity = .08 + speedFactor * .2 + (throttle > 0 ? .04 : 0);

        /* Barriers and orbs */
        updateBarriers(dt);
        updateOrbs(dt);
        updateOrbVisuals();
        barrierPanelMaterial.opacity = .48 + Math.sin(time * 4.8) * .1;
        lampMaterial.opacity = .82;

        /* Ship visual */
        const bob = Math.sin(time * 2.4) * (reducedMotion ? .02 : .055);
        ship.position.x = playerX;
        ship.position.y = 1.02 + bob + Math.sin(time * 8.2) * .012;
        ship.rotation.z = -steer * .26;
        ship.rotation.y = -steer * .12;
        ship.rotation.x = Math.min(.06, speedFactor * .06) + Math.sin(time * 3.1) * .008;
        const boost = clamp((speed - 30) / 36, 0, 1);
        flames.forEach((flame) => {
            const flicker = .82 + Math.sin(time * 31 + flame.position.x) * .16;
            flame.scale.z = (.7 + boost * 1.15) * flicker;
            flame.position.z = flame.userData.baseZ + flame.scale.z * .12;
            flame.material.opacity = .32 + boost * .25;
        });
        underGlow.material.opacity = .28 + speedFactor * .17;
        shield.visible = invulnerable;
        if (invulnerable) {
            const pulse = 1 + Math.sin(time * 15) * .04;
            shield.scale.set(pulse, pulse, pulse);
            shieldMaterial.opacity = .1 + Math.sin(time * 11) * .04;
            if (!reducedMotion) ship.visible = Math.floor(time * 22) % 2 === 0;
        } else {
            ship.visible = true;
        }

        /* Particles */
        updateParticles(dt);

        /* Camera */
        const attract = state === 'attract' || state === 'ended';
        const portrait = camera.aspect < .8;
        if (attract) {
            const orbit = time * (state === 'attract' ? .18 : .07);
            desiredCam.set(
                1.1 + Math.sin(orbit) * 1.7,
                5 + Math.sin(orbit * .7) * .28,
                10.5 + Math.cos(orbit * .85) * .55
            );
            desiredLook.set(Math.sin(orbit * .55) * .7, 1.4, -17);
        } else {
            const camFollow = portrait ? .88 : .62;
            const lookFollow = portrait ? .82 : .34;
            desiredCam.set(playerX * camFollow, 4.72 + speedFactor * .38, 9.75 - speedFactor * .3);
            desiredLook.set(playerX * lookFollow, 1.16, -17);
        }
        const follow = state === 'attract' || state === 'ended' ? 1.8 : 4.2;
        const blend = 1 - Math.exp(-dt * follow);
        camBase.lerp(desiredCam, blend);
        lookBase.lerp(desiredLook, blend);

        shake *= Math.exp(-dt * 6.2);
        const shakeAmount = reducedMotion ? 0 : shake;
        shakeOffset.set(
            rand(-1, 1) * shakeAmount * .16,
            rand(-1, 1) * shakeAmount * .12,
            rand(-1, 1) * shakeAmount * .08
        );
        camera.position.copy(camBase).add(shakeOffset);
        camera.lookAt(
            lookBase.x + shakeOffset.x * .25,
            lookBase.y + shakeOffset.y * .25,
            lookBase.z + shakeOffset.z * .2
        );
        camera.rotateZ(-steer * .012 + (reducedMotion ? 0 : Math.sin(time * 1.7) * .003));

        targetFov = 64 + speedFactor * 9 + (state === 'attract' ? -2 : 0) + (portrait ? 5 : 0);
        if (Math.abs(camera.fov - targetFov) > .02) {
            camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 2.2);
            camera.updateProjectionMatrix();
        }

        /* Slow light drift */
        keyLight.color.setHSL(.58 + Math.sin(time * .055) * .05, .42, .72);
        magentaLight.intensity = 24 + Math.sin(time * 1.25) * 5;
        cyanLight.intensity = 27 + Math.sin(time * 1.05 + 1.4) * 5;
        starMaterial.opacity = .55 + Math.sin(time * .8) * .07;
        horizonMaterial.opacity = .28 + Math.sin(time * .4) * .05;
    };

    const prepare = () => renderer.compileAsync(scene, camera);

    const render = () => {
        renderer.render(scene, camera);
    };

    const resize = (width = window.innerWidth, height = window.innerHeight) => {
        const safeWidth = Math.max(1, Math.floor(width));
        const safeHeight = Math.max(1, Math.floor(height));
        renderer.setSize(safeWidth, safeHeight, false);
        camera.aspect = safeWidth / safeHeight;
        camera.updateProjectionMatrix();
    };

    const setPixelRatio = (ratio) => {
        renderer.setPixelRatio(Math.max(.75, Math.min(ratio, isMobile ? 1.45 : 2)));
        resize();
    };

    await yieldBuild('Starting the engine…');
    resize();
    clockStart = performance.now();

    return {
        scene,
        camera,
        renderer,
        advance,
        prepare,
        render,
        resize,
        setPixelRatio,
        dispose: disposeResources,
        addShake,
        pickupBurst,
        hitBurst,
        confetti,
        spawnBarrier,
        spawnOrb,
        spawnOrbTrail,
        deactivateOrb,
        clearHazards,
        clearOrbs,
        clearAll,
        barriers: barrierPool,
        orbs: orbData,
        spawnZ: SPAWN_Z,
        getTime: () => (performance.now() - clockStart) / 1000
    };
    } catch (error) {
        disposeResources();
        throw error;
    }
}
