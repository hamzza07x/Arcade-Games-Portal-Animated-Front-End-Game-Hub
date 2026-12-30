/* ==========================================================================
   SNOW RALLY — world, light and post-processing
   Builds the alpine environment from pure maths and procedural textures:
   terrain, road ribbons with five surfaces, snowbanks, cracked lake ice with
   a planar reflection pass, procedural sky + PMREM environment, pooled snow
   VFX, rally props, headlight rigs and a restrained cinematic post pass.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';
import {
    LAKE, ROAD_HALF, SURFACE, lakeEllipse, smoothstep, clamp, lerp
} from './track.js';
import {
    mulberry32, makeValueNoise, createSnowSet, createBankSet, createIceSet, createRoadTexture, createGlowTexture
} from './textures.js';
import { createParticles } from './particles.js';
import { createProps } from './props.js';
import { SURFACES as PHYS_SURFACES } from './physics.js';

export const WORLD_HALF = 450;
export const TERRAIN_RES = 192;
const GRID_STEP = (WORLD_HALF * 2) / TERRAIN_RES;
const GRID_N = TERRAIN_RES + 1;
export const ICE_Y = LAKE.y - 0.7;          // 38.3 — frozen lake surface
const LAKE_K = 1.125;                        // ice sheet radius factor (e≈1.27)
export const SURFACE_IDS = ['asphalt', 'compacted', 'fresh', 'ice', 'slush', 'offroad'];

/* --------------------------------------------------------------------------
   Weather presets
   -------------------------------------------------------------------------- */
export const WEATHER_PRESETS = {
    clear: { key: 'clear', label: 'Clear', snow: 0.0, cloud: 0.1, fogNear: 72, fogFar: 660, windX: 0.55, windZ: 0.2, sunMul: 1.0, hemiMul: 1.0, grip: 1.0, desc: 'Cold sun, long views, full grip.' },
    light: { key: 'light', label: 'Light snow', snow: 0.36, cloud: 0.45, fogNear: 46, fogFar: 430, windX: 1.25, windZ: 0.45, sunMul: 0.78, hemiMul: 1.05, grip: 0.965, desc: 'Steady flurries, softened light, slightly less bite.' },
    heavy: { key: 'heavy', label: 'Heavy snow', snow: 1.0, cloud: 0.94, fogNear: 16, fogFar: 215, windX: 2.7, windZ: 1.15, sunMul: 0.42, hemiMul: 1.12, grip: 0.925, desc: 'Dense squall, short views, slicker roads.' }
};

const PALETTE = {
    dayClear: { zenith: 0x2a66c2, horizon: 0xd4e7f7, sun: 0xfff0d2, cloudLight: 0xffffff, cloudDark: 0x9fb4c9, hemiSky: 0x9cc6ff, hemiGround: 0xe8f0f8 },
    dayCloud: { zenith: 0x6c8299, horizon: 0xc2cedb, sun: 0xe6edf5, cloudLight: 0xe2e9f0, cloudDark: 0x7e8fa2, hemiSky: 0xb9c9da, hemiGround: 0xdfe8f1 },
    eveClear: { zenith: 0x14275a, horizon: 0xf39a6a, sun: 0xffa052, cloudLight: 0xffc095, cloudDark: 0x4a3e67, hemiSky: 0x6a7dc6, hemiGround: 0xa9a4cf },
    eveCloud: { zenith: 0x25304c, horizon: 0x99819a, sun: 0xd48772, cloudLight: 0xb9a4bb, cloudDark: 0x393b5b, hemiSky: 0x7883ad, hemiGround: 0x8d8ba8 }
};

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
const _cA = new THREE.Color();
const _cB = new THREE.Color();
const _cOut = new THREE.Color();
const DEG = Math.PI / 180;

/* Reusable noise fields for terrain shape. */
const N1 = makeValueNoise(311, 64);
const N2 = makeValueNoise(337, 64);
const N3 = makeValueNoise(359, 64);
const N4 = makeValueNoise(383, 64);
const N5 = makeValueNoise(401, 64);
function fbmWorld(x, z, scale, seedBias = 0) {
    const n1 = seedBias === 0 ? N1 : (seedBias === 1 ? N3 : N5);
    const n2 = seedBias === 0 ? N2 : (seedBias === 1 ? N4 : N1);
    const a = n1(x * scale + 11.3, z * scale + 4.7);
    const b = n2(x * scale * 2.17 + 5.1, z * scale * 2.17 + 1.9);
    const c = N3(x * scale * 4.63 + 9.2, z * scale * 4.63 + 3.3);
    return a * 0.58 + b * 0.27 + c * 0.15;
}

/* ==========================================================================
   createWorld
   ========================================================================== */
export function createWorld({ canvas, track, quality = 2 }) {
    const bootT = performance.now();
    const bootProfile = {};
    const mark = (key) => { bootProfile[key] = Math.round(performance.now() - bootT); };
    let tier = clamp(Math.round(quality), 0, 2);
    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let motionBlur = true;
    let disposed = false;

    /* ---------------------------------------------------------------------
       Renderer
       --------------------------------------------------------------------- */
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: tier >= 1,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        depth: true
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xcfe3f4, 60, 600);

    const cameraDefault = new THREE.PerspectiveCamera(58, 1, 0.3, 1400);

    /* ---------------------------------------------------------------------
       Weather + time-of-day state
       --------------------------------------------------------------------- */
    let weatherMode = 'light';
    const weather = { ...WEATHER_PRESETS.light };
    let weatherTarget = WEATHER_PRESETS.light;
    let eveningTarget = 0.2;
    let evening = 0.2;
    let lampFactor = 0.1;

    const palette = {
        zenith: new THREE.Color(), horizon: new THREE.Color(), sun: new THREE.Color(),
        cloudLight: new THREE.Color(), cloudDark: new THREE.Color(),
        hemiSky: new THREE.Color(), hemiGround: new THREE.Color(),
        fog: new THREE.Color(), envGround: new THREE.Color(0xdde8f3)
    };
    const sunDir = new THREE.Vector3(-0.5, 0.5, -0.7).normalize();

    /* ---------------------------------------------------------------------
       Lights
       --------------------------------------------------------------------- */
    const hemi = new THREE.HemisphereLight(0x9cc6ff, 0xe8f0f8, 0.7);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff0d2, 3.0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(tier === 2 ? 2048 : 1024, tier === 2 ? 2048 : 1024);
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 260;
    const shadowExtent = 48;
    sun.shadow.camera.left = -shadowExtent;
    sun.shadow.camera.right = shadowExtent;
    sun.shadow.camera.top = shadowExtent;
    sun.shadow.camera.bottom = -shadowExtent;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.05;
    scene.add(sun);
    scene.add(sun.target);

    /* ---------------------------------------------------------------------
       Sky dome (ray-projected sphere, always drawn first)
       --------------------------------------------------------------------- */
    const skyUniforms = {
        uZenith: { value: new THREE.Color(0x2a66c2) },
        uHorizon: { value: new THREE.Color(0xd4e7f7) },
        uGround: { value: new THREE.Color(0xdde8f3) },
        uSunColor: { value: new THREE.Color(0xfff0d2) },
        uSunDir: { value: sunDir.clone() },
        uCloudLight: { value: new THREE.Color(0xffffff) },
        uCloudDark: { value: new THREE.Color(0x9fb4c9) },
        uCloud: { value: 0.4 },
        uStars: { value: 0 },
        uTime: { value: 0 },
        uSunVis: { value: 1 }
    };
    const skyMaterial = new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        depthTest: false,
        depthWrite: false,
        side: THREE.BackSide,
        vertexShader: /* glsl */`
            varying vec3 vDir;
            void main() {
                vDir = normalize(position);
                vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0);
                gl_Position = vec4(p.xy, p.w, p.w);
            }
        `,
        fragmentShader: /* glsl */`
            precision highp float;
            varying vec3 vDir;
            uniform vec3 uZenith, uHorizon, uGround, uSunColor, uSunDir, uCloudLight, uCloudDark;
            uniform float uCloud, uStars, uTime, uSunVis;

            float hash21(vec2 p) {
                p = fract(p * vec2(123.34, 456.21));
                p += dot(p, p + 45.32);
                return fract(p.x * p.y);
            }
            float vnoise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);
                vec2 u = f * f * (3.0 - 2.0 * f);
                return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
                           mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
            }
            float fbm(vec2 p) {
                float s = 0.0;
                float a = 0.5;
                for (int i = 0; i < 5; i++) {
                    s += a * vnoise(p);
                    p = p * 2.03 + vec2(17.1, 9.2);
                    a *= 0.5;
                }
                return s;
            }
            void main() {
                vec3 dir = normalize(vDir);
                float h = dir.y;
                float up = clamp(h, 0.0, 1.0);
                vec3 col = mix(uHorizon, uZenith, pow(up, 0.46));
                float sd = clamp(dot(dir, uSunDir), 0.0, 1.0);
                float disc = smoothstep(0.99955, 0.99988, sd);
                float glow = pow(sd, 30.0) * 0.5 + pow(sd, 6.0) * 0.16;
                col += uSunColor * (disc * 3.2 + glow) * uSunVis;

                if (uCloud > 0.004 && h > -0.03) {
                    vec2 cuv = dir.xz / (max(h, 0.0) + 0.22) * 0.5 + vec2(uTime * 0.0032, uTime * 0.0016);
                    float n = fbm(cuv * 0.9);
                    float n2 = fbm(cuv * 2.1 + 7.3);
                    float thresh = mix(0.7, 0.26, uCloud);
                    float cover = smoothstep(thresh, thresh + 0.3, n * 0.64 + n2 * 0.36 + uCloud * 0.16);
                    float lit = clamp((n2 - n) * 1.5 + 0.56 + sd * 0.32, 0.0, 1.0);
                    vec3 cloudCol = mix(uCloudDark, uCloudLight, lit);
                    cloudCol += uSunColor * pow(sd, 8.0) * 0.28 * uSunVis;
                    float fade = smoothstep(-0.03, 0.16, h);
                    col = mix(col, cloudCol, cover * fade * (0.42 + 0.58 * uCloud));
                }
                col = mix(col, uHorizon, exp(-abs(h) * 13.0) * 0.55);
                col = mix(col, uGround, smoothstep(0.0, -0.2, h));

                if (uStars > 0.01 && h > 0.02) {
                    vec3 p = dir * 240.0;
                    vec3 cell = floor(p);
                    vec3 f = fract(p) - 0.5;
                    float rnd = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
                    vec3 jit = vec3(fract(rnd * 13.7), fract(rnd * 71.3), fract(rnd * 37.1)) - 0.5;
                    float d = length(f - jit * 0.5);
                    float star = smoothstep(0.9955, 1.0, rnd) * smoothstep(0.17, 0.0, d);
                    float tw = 0.6 + 0.4 * sin(uTime * 2.4 + rnd * 90.0);
                    col += vec3(0.82, 0.9, 1.0) * star * tw * uStars * smoothstep(0.02, 0.26, h);
                }
                gl_FragColor = vec4(col, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    });
    const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), skyMaterial);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -100;
    skyMesh.matrixAutoUpdate = false;
    scene.add(skyMesh);

    /* ---------------------------------------------------------------------
       Procedural PMREM environment for paint, ice and glass reflections
       --------------------------------------------------------------------- */
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileCubemapShader();
    let envRT = null;
    const envState = { evening: -1, cloud: -1, lastBuild: -10 };

    function buildEnvMap() {
        const envScene = new THREE.Scene();
        const geo = new THREE.SphereGeometry(10, 24, 14);
        const pos = geo.getAttribute('position');
        const colors = new Float32Array(pos.count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < pos.count; i += 1) {
            const y = pos.getY(i) / 10;
            if (y >= 0) c.copy(palette.horizon).lerp(palette.zenith, Math.pow(y, 0.55));
            else c.copy(palette.horizon).lerp(palette.envGround, clamp(-y * 2.4, 0, 1));
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
        envScene.add(new THREE.Mesh(geo, mat));
        const sunGeo = new THREE.SphereGeometry(1.05, 12, 8);
        const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(palette.sun.r * 8 + 0.6, palette.sun.g * 7.2 + 0.5, palette.sun.b * 6.2 + 0.4) });
        const sunBall = new THREE.Mesh(sunGeo, sunMat);
        sunBall.position.copy(sunDir).multiplyScalar(8.4);
        envScene.add(sunBall);
        const next = pmrem.fromScene(envScene, 0.035);
        geo.dispose();
        mat.dispose();
        sunGeo.dispose();
        sunMat.dispose();
        if (envRT) envRT.dispose();
        envRT = next;
        scene.environment = envRT.texture;
        envState.evening = evening;
        envState.cloud = weather.cloud;
    }

    /* ---------------------------------------------------------------------
       Terrain heightfield — designed valley, ridge lift and a frozen tarn
       --------------------------------------------------------------------- */
    const near = { i: 0, s: 0, frac: 0, lat: 0, y: 0, tx: 1, tz: 0, rx: 0, rz: 1, slope: 0, dist: 0 };
    const heightGrid = new Float32Array(GRID_N * GRID_N);

    function rawTerrain(x, z) {
        const nr = track.nearest(x, z, near);
        const dist = nr.dist;
        const lat = nr.lat;
        const e = lakeEllipse(x, z);
        const lakeCore = 1 - smoothstep(0.86, 1.16, e);      // 1 deep inside lake
        const crossSlope = lat * 0.055 * (1 - lakeCore);
        const dip = -0.34 * (1 - smoothstep(4.3, 6.2, dist));
        const corridor = nr.y + crossSlope + dip;

        /* Mountain massing: tilted base rising to the south and west, peaks at the rim. */
        const westF = 1 - smoothstep(-310, -90, x);
        const southF = 1 - smoothstep(-420, -250, z);
        const rim = Math.max(Math.abs(x), Math.abs(z));
        const edgeF = smoothstep(0.64, 1.0, rim / 450);
        let m = 16 - 0.065 * (z + 10) - 0.02 * x + westF * 20 + southF * 44 + edgeF * 62;
        const big = fbmWorld(x, z, 0.0042, 0);
        const detail = fbmWorld(x + 60, z - 40, 0.0155, 1);
        const rough = (big - 0.5) * 2 * (4.5 + 15 * edgeF + 9 * westF + 9 * southF);
        m += rough + (detail - 0.5) * 2 * (2.0 + 3.4 * edgeF + 1.4 * westF);
        m += smoothstep(378, 452, rim) * 30;

        const w = smoothstep(7.2, 68, dist);
        let h = corridor + (m - corridor) * w;
        h += (fbmWorld(x - 20, z + 90, 0.035, 2) - 0.5) * 2 * 0.75 * smoothstep(6.4, 16, dist) * (1 - lakeCore);

        /* Raised snowy shore ring hides the ice sheet edge. */
        const shore = smoothstep(1.42, 1.25, e) * smoothstep(1.07, 1.2, e);
        if (shore > 0.001) h = lerp(h, Math.max(h, LAKE.y + 0.42), shore);

        /* Lake bed. */
        const bed = LAKE.y - 2.7 + (fbmWorld(x, z, 0.03, 1) - 0.5) * 1.1;
        const lakeMix = lakeCore * smoothstep(4.4, 9.8, dist);
        h = lerp(h, bed, lakeMix);
        return h;
    }

    for (let gz = 0; gz < GRID_N; gz += 1) {
        const z = -WORLD_HALF + gz * GRID_STEP;
        for (let gx = 0; gx < GRID_N; gx += 1) {
            const x = -WORLD_HALF + gx * GRID_STEP;
            heightGrid[gx + gz * GRID_N] = rawTerrain(x, z);
        }
    }

    function groundHeight(x, z) {
        const fx = clamp((x + WORLD_HALF) / GRID_STEP, 0, GRID_N - 1.001);
        const fz = clamp((z + WORLD_HALF) / GRID_STEP, 0, GRID_N - 1.001);
        const ix = Math.floor(fx);
        const iz = Math.floor(fz);
        const tx = fx - ix;
        const tz = fz - iz;
        const i0 = ix + iz * GRID_N;
        const a = heightGrid[i0];
        const b = heightGrid[i0 + 1];
        const c = heightGrid[i0 + GRID_N];
        const d = heightGrid[i0 + GRID_N + 1];
        return (a + (b - a) * tx) * (1 - tz) + (c + (d - c) * tx) * tz;
    }

    /* ---------------------------------------------------------------------
       Procedural texture sets
       --------------------------------------------------------------------- */
    /* 256 px tiles are plenty for 8–24 m repeat spans and keep boot fast. */
    const textureSize = 256;
    const snowSet = createSnowSet(textureSize);
    mark('tex:snow');
    const bankSet = createBankSet(128);
    mark('tex:bank');
    const iceSet = createIceSet(256);
    mark('tex:ice');
    const roadMaps = {
        asphalt: createRoadTexture('asphalt'),
        compacted: createRoadTexture('compacted'),
        fresh: createRoadTexture('fresh'),
        ice: createRoadTexture('ice'),
        slush: createRoadTexture('slush')
    };
    mark('tex:roads');
    const glowTex = createGlowTexture();
    const textureAtlas = { snow: snowSet, bank: bankSet, ice: iceSet, roads: roadMaps };
    mark('textures');

    /* ---------------------------------------------------------------------
       Terrain mesh
       --------------------------------------------------------------------- */
    const terrainGeo = new THREE.BufferGeometry();
    {
        const count = GRID_N * GRID_N;
        const pos = new Float32Array(count * 3);
        const uv = new Float32Array(count * 2);
        const col = new Float32Array(count * 3);
        for (let gz = 0; gz < GRID_N; gz += 1) {
            const z = -WORLD_HALF + gz * GRID_STEP;
            for (let gx = 0; gx < GRID_N; gx += 1) {
                const x = -WORLD_HALF + gx * GRID_STEP;
                const i = gx + gz * GRID_N;
                pos[i * 3] = x;
                pos[i * 3 + 1] = heightGrid[i];
                pos[i * 3 + 2] = z;
                uv[i * 2] = x / 24;
                uv[i * 2 + 1] = z / 24;
            }
        }
        const idx = new Uint32Array(TERRAIN_RES * TERRAIN_RES * 6);
        let p = 0;
        for (let gz = 0; gz < TERRAIN_RES; gz += 1) {
            for (let gx = 0; gx < TERRAIN_RES; gx += 1) {
                const a = gx + gz * GRID_N;
                const b = a + 1;
                const c = a + GRID_N;
                const d = c + 1;
                idx[p] = a; idx[p + 1] = c; idx[p + 2] = b;
                idx[p + 3] = b; idx[p + 4] = c; idx[p + 5] = d;
                p += 6;
            }
        }
        terrainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        terrainGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        terrainGeo.setIndex(new THREE.BufferAttribute(idx, 1));
        terrainGeo.computeVertexNormals();
        const nrm = terrainGeo.getAttribute('normal');
        const nTint = makeValueNoise(911, 64);
        const nRock = makeValueNoise(937, 64);
        for (let i = 0; i < count; i += 1) {
            const x = pos[i * 3];
            const z = pos[i * 3 + 2];
            const ny = nrm.getY(i);
            const slope = 1 - ny;
            const tint = nTint(x * 0.045, z * 0.045);
            const rockNoise = nRock(x * 0.09, z * 0.09);
            const rockF = smoothstep(0.16, 0.36, slope + (rockNoise - 0.5) * 0.16);
            /* snow: bright, faintly cool in dips; rock: slate with snow dusting */
            const snowR = 0.9 + tint * 0.09;
            const snowG = 0.93 + tint * 0.07;
            const snowB = 0.985 + tint * 0.02;
            const rr = rockF;
            col[i * 3] = lerp(snowR, 0.34 + rockNoise * 0.12, rr);
            col[i * 3 + 1] = lerp(snowG, 0.355 + rockNoise * 0.12, rr);
            col[i * 3 + 2] = lerp(snowB, 0.395 + rockNoise * 0.12, rr);
        }
        terrainGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        terrainGeo.computeBoundingSphere();
    }
    const terrainMat = new THREE.MeshStandardMaterial({
        map: snowSet.albedo,
        normalMap: snowSet.normal,
        normalScale: new THREE.Vector2(1.15, 1.15),
        roughnessMap: snowSet.roughness,
        roughness: 1.0,
        metalness: 0.0,
        vertexColors: true,
        envMapIntensity: 0.42
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.name = 'terrain';
    terrain.receiveShadow = true;
    terrain.castShadow = true;
    scene.add(terrain);

    /* ---------------------------------------------------------------------
       Road ribbons — one mesh per contiguous surface zone
       --------------------------------------------------------------------- */
    const ROAD_COLS = [-ROAD_HALF, -ROAD_HALF * 0.5, 0, ROAD_HALF * 0.5, ROAD_HALF];
    const ROAD_CROWN = [0.0, 0.02, 0.045, 0.02, 0.0];
    const bankNormal = bankSet.normal.clone();
    bankNormal.needsUpdate = true;
    const roadMats = {
        asphalt: new THREE.MeshStandardMaterial({
            map: roadMaps.asphalt, roughness: 0.6, metalness: 0.04, normalMap: bankNormal,
            normalScale: new THREE.Vector2(0.45, 0.45), envMapIntensity: 0.75
        }),
        compacted: new THREE.MeshStandardMaterial({
            map: roadMaps.compacted, roughness: 0.76, metalness: 0.0, normalMap: bankNormal,
            normalScale: new THREE.Vector2(0.95, 0.95), envMapIntensity: 0.5
        }),
        fresh: new THREE.MeshStandardMaterial({
            map: roadMaps.fresh, roughness: 0.9, metalness: 0.0, normalMap: bankNormal,
            normalScale: new THREE.Vector2(1.25, 1.25), envMapIntensity: 0.4
        }),
        ice: new THREE.MeshStandardMaterial({
            map: roadMaps.ice, roughness: 0.12, metalness: 0.08, normalMap: bankNormal,
            normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 1.8, color: 0xe6f0f8
        }),
        slush: new THREE.MeshStandardMaterial({
            map: roadMaps.slush, roughness: 0.44, metalness: 0.02, normalMap: bankNormal,
            normalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: 0.85
        })
    };
    const roadGroup = new THREE.Group();
    roadGroup.name = 'roads';
    scene.add(roadGroup);
    const surfaceKey = ['asphalt', 'compacted', 'fresh', 'ice', 'slush'];
    const roadGeometries = [];

    track.zones.forEach((zone) => {
        const rows = zone.end - zone.start + 1;
        const cols = ROAD_COLS.length;
        const pos = new Float32Array(rows * cols * 3);
        const uv = new Float32Array(rows * cols * 2);
        for (let r = 0; r < rows; r += 1) {
            const i = (zone.start + r) % track.N;
            const s = (zone.start + r) * track.step;
            for (let c = 0; c < cols; c += 1) {
                const lat = ROAD_COLS[c];
                const vi = r * cols + c;
                pos[vi * 3] = track.x[i] + track.rx[i] * lat;
                pos[vi * 3 + 1] = track.y[i] + ROAD_CROWN[c];
                pos[vi * 3 + 2] = track.z[i] + track.rz[i] * lat;
                uv[vi * 2] = (lat + ROAD_HALF) / (ROAD_HALF * 2);
                uv[vi * 2 + 1] = s / 7.6;
            }
        }
        const idx = new Uint32Array((rows - 1) * (cols - 1) * 6);
        let q = 0;
        for (let r = 0; r < rows - 1; r += 1) {
            for (let c = 0; c < cols - 1; c += 1) {
                const a = r * cols + c;
                const b = a + 1;
                const d = a + cols;
                const e = d + 1;
                idx[q] = a; idx[q + 1] = d; idx[q + 2] = b;
                idx[q + 3] = b; idx[q + 4] = d; idx[q + 5] = e;
                q += 6;
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        geo.setIndex(new THREE.BufferAttribute(idx, 1));
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        roadGeometries.push(geo);
        const mesh = new THREE.Mesh(geo, roadMats[surfaceKey[zone.type]]);
        mesh.receiveShadow = true;
        mesh.castShadow = false;
        mesh.name = `road-${surfaceKey[zone.type]}-${zone.start}`;
        roadGroup.add(mesh);
    });

    /* ---------------------------------------------------------------------
       Snowbanks — ploughed ribbon following the entire lap. On the lake
       crossing the outer edge drops under the ice as a causeway skirt.
       --------------------------------------------------------------------- */
    const BANK_OFFSETS = [ROAD_HALF - 0.22, ROAD_HALF + 0.02, 4.72, 5.05, 5.45, 5.95];
    const BANK_HEIGHTS = [0.005, 0.15, 0.48, 0.62, 0.42, 0.0];
    const BANK_TINTS = [[0.84, 0.88, 0.95], [0.9, 0.93, 0.98], [0.97, 0.98, 1.0], [1.0, 1.0, 1.0], [0.97, 0.98, 1.0], [0.9, 0.93, 0.98]];
    const bankCols = BANK_OFFSETS.length * 2;
    let snowbankMesh = null;
    const snowbankGeo = (() => {
        const rows = track.N + 1;
        const pos = new Float32Array(rows * bankCols * 3);
        const uv = new Float32Array(rows * bankCols * 2);
        const col = new Float32Array(rows * bankCols * 3);
        for (let r = 0; r < rows; r += 1) {
            const i = r % track.N;
            for (let k = 0; k < bankCols; k += 1) {
                const side = k < 6 ? -1 : 1;
                const ci = k < 6 ? k : k - 6;
                const lat = side * BANK_OFFSETS[ci];
                const wx = track.x[i] + track.rx[i] * lat;
                const wz = track.z[i] + track.rz[i] * lat;
                const vi = r * bankCols + k;
                let y = track.y[i] + BANK_HEIGHTS[ci];
                if (ci === 3) y += 0.12 * Math.sin(i * 0.21 + side * 1.3) + 0.07 * Math.sin(i * 0.47 + side * 2.1);
                if (ci === 4) y += 0.09 * Math.sin(i * 0.23 + side * 0.7) + 0.05 * Math.sin(i * 0.53 + side);
                if (ci === 5) {
                    const e = lakeEllipse(wx, wz);
                    const lakeF = 1 - smoothstep(1.02, 1.18, e);
                    const outerGround = groundHeight(wx, wz) - 0.28;
                    const skirt = ICE_Y - 0.42;
                    y = lerp(Math.min(outerGround, track.y[i] + lat * 0.055 - 0.1), skirt, lakeF);
                }
                pos[vi * 3] = wx;
                pos[vi * 3 + 1] = y;
                pos[vi * 3 + 2] = wz;
                uv[vi * 2] = (ci / 5) * 1.5 + (side > 0 ? 0.37 : 0);
                uv[vi * 2 + 1] = (i * track.step) / 5.5;
                const tint = BANK_TINTS[ci];
                col[vi * 3] = tint[0];
                col[vi * 3 + 1] = tint[1];
                col[vi * 3 + 2] = tint[2];
            }
        }
        const idx = new Uint32Array((rows - 1) * (bankCols - 1) * 6);
        let q = 0;
        for (let r = 0; r < rows - 1; r += 1) {
            for (let c = 0; c < bankCols - 1; c += 1) {
                const a = r * bankCols + c;
                const b = a + 1;
                const d = a + bankCols;
                const e = d + 1;
                idx[q] = a; idx[q + 1] = d; idx[q + 2] = b;
                idx[q + 3] = b; idx[q + 4] = d; idx[q + 5] = e;
                q += 6;
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        geo.setIndex(new THREE.BufferAttribute(idx, 1));
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        return geo;
    })();
    const snowbankMat = new THREE.MeshStandardMaterial({
        map: bankSet.albedo, normalMap: bankSet.normal, normalScale: new THREE.Vector2(1.1, 1.1),
        roughness: 0.9, metalness: 0.0, vertexColors: true, envMapIntensity: 0.38
    });
    snowbankMesh = new THREE.Mesh(snowbankGeo, snowbankMat);
    snowbankMesh.name = 'snowbanks';
    snowbankMesh.receiveShadow = true;
    snowbankMesh.castShadow = true;
    snowbankMesh.frustumCulled = false;
    scene.add(snowbankMesh);

    /* ---------------------------------------------------------------------
       Frozen lake — PBR ice sheet + planar-reflection overlay
       --------------------------------------------------------------------- */
    function makeLakeGeometry() {
        const geo = new THREE.CircleGeometry(1, 84);
        geo.rotateX(-Math.PI / 2);
        const pos = geo.getAttribute('position');
        const uv = geo.getAttribute('uv');
        for (let i = 0; i < pos.count; i += 1) {
            const x = pos.getX(i) * LAKE.rx * LAKE_K + LAKE.cx;
            const z = pos.getZ(i) * LAKE.rz * LAKE_K + LAKE.cz;
            pos.setXYZ(i, x, 0, z);
            uv.setXY(i, x / 17, z / 17);
        }
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        return geo;
    }
    const lakeGeo = makeLakeGeometry();
    const iceBaseMat = new THREE.MeshStandardMaterial({
        map: iceSet.albedo, normalMap: iceSet.normal, normalScale: new THREE.Vector2(0.8, 0.8),
        roughnessMap: iceSet.roughness, roughness: 1.0, metalness: 0.12,
        envMapIntensity: 1.8, color: 0xffffff
    });
    const lakeBase = new THREE.Mesh(lakeGeo, iceBaseMat);
    lakeBase.position.y = ICE_Y;
    lakeBase.receiveShadow = true;
    lakeBase.name = 'lakeIce';
    lakeBase.renderOrder = 0;
    scene.add(lakeBase);

    const reflectTarget = new THREE.WebGLRenderTarget(4, 4, {
        type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: false,
        minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter
    });
    reflectTarget.texture.generateMipmaps = false;
    const mirrorCamera = new THREE.PerspectiveCamera();
    const reflectPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -ICE_Y);

    const iceOverlayUniforms = {
        tReflect: { value: reflectTarget.texture },
        tAlbedo: { value: iceSet.albedo },
        tNormal: { value: iceSet.normal },
        tRough: { value: iceSet.roughness },
        uResolution: { value: new THREE.Vector2(4, 4) },
        uFogColor: { value: new THREE.Color(0xcfe3f4) },
        uFogNear: { value: 60 },
        uFogFar: { value: 600 },
        uMirror: { value: 1.0 },
        uTime: { value: 0 }
    };
    const iceOverlayMat = new THREE.ShaderMaterial({
        uniforms: iceOverlayUniforms,
        transparent: false,
        depthWrite: true,
        vertexShader: /* glsl */`
            varying vec2 vUv;
            varying vec3 vWorld;
            void main() {
                vUv = uv;
                vec4 w = modelMatrix * vec4(position, 1.0);
                vWorld = w.xyz;
                gl_Position = projectionMatrix * viewMatrix * w;
            }
        `,
        fragmentShader: /* glsl */`
            precision highp float;
            uniform sampler2D tReflect, tAlbedo, tNormal, tRough;
            uniform vec2 uResolution;
            uniform vec3 uFogColor;
            uniform float uFogNear, uFogFar, uMirror, uTime;
            varying vec2 vUv;
            varying vec3 vWorld;
            void main() {
                vec3 nTex = texture2D(tNormal, vUv * 1.45).xyz * 2.0 - 1.0;
                float rough = texture2D(tRough, vUv * 1.45).r;
                vec3 albedo = texture2D(tAlbedo, vUv * 1.45).rgb;
                vec3 viewVec = cameraPosition - vWorld;
                float dist = length(viewVec);
                vec3 viewDir = viewVec / max(dist, 0.001);
                float ndv = clamp(viewDir.y, 0.0, 1.0);
                vec2 suv = gl_FragCoord.xy / uResolution;
                vec2 distort = nTex.xz * (0.012 + 0.03 * rough) / (1.0 + dist * 0.035);
                vec3 refl = texture2D(tReflect, clamp(suv + distort, vec2(0.002), vec2(0.998))).rgb;
                vec3 reflWide = texture2D(tReflect, clamp(suv + distort * 2.4 + vec2(0.004), vec2(0.002), vec2(0.998))).rgb;
                refl = mix(refl, reflWide, clamp(rough * 0.9, 0.0, 1.0));
                float fres = pow(1.0 - ndv, 3.0);
                float mirror = uMirror * mix(0.34, 0.88, fres) * (1.0 - rough * 0.62);
                /* direct sun glint on clear ice */
                vec3 col = mix(albedo, refl * 0.9, clamp(mirror, 0.0, 0.94));
                float fogF = smoothstep(uFogNear, uFogFar, dist);
                col = mix(col, uFogColor, fogF);
                gl_FragColor = vec4(col, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
            }
        `
    });
    const iceOverlay = new THREE.Mesh(lakeGeo, iceOverlayMat);
    iceOverlay.position.y = ICE_Y + 0.035;
    iceOverlay.name = 'lakeReflection';
    iceOverlay.renderOrder = 2;
    scene.add(iceOverlay);

    /* ---------------------------------------------------------------------
       Snow VFX + rally props
       --------------------------------------------------------------------- */
    mark('terrain+road+lake');
    const particles = createParticles(scene);
    mark('particles');
    const props = createProps({ scene, track, groundHeight, textures: textureAtlas, quality: tier });
    mark('props');

    /* ---------------------------------------------------------------------
       Headlight rig — two spots, additive light cones and lens glows
       --------------------------------------------------------------------- */
    const headRig = new THREE.Group();
    headRig.name = 'headlightRig';
    scene.add(headRig);
    const beamGroup = new THREE.Group();
    beamGroup.name = 'headlightBeams';
    headRig.add(beamGroup);
    /* One shared spotlight (instead of two) keeps every lit shader leaner to
       compile and shade; the twin additive cones and lens glows still draw
       both beams visually. The light stays in the scene at zero intensity so
       dusk never changes the light count (which would recompile materials). */
    const headSpots = [];
    {
        const spot = new THREE.SpotLight(0xfff0d4, 0, 92, 0.6, 0.72, 1.5);
        spot.position.set(0, 0.86, 2.06);
        spot.target.position.set(0, -1.2, 26);
        headRig.add(spot);
        headRig.add(spot.target);
        headSpots.push(spot);
    }
    const beamGeo = new THREE.ConeGeometry(1, 1, 18, 1, true);
    beamGeo.rotateX(-Math.PI / 2);
    beamGeo.translate(0, 0, 0.5);
    const beamMat = new THREE.ShaderMaterial({
        uniforms: {
            uColor: { value: new THREE.Color(0xfff1d6) },
            uOpacity: { value: 0.0 }
        },
        vertexShader: /* glsl */`
            varying float vT;
            varying vec3 vNormalV;
            varying vec3 vViewV;
            void main() {
                vT = position.z;
                vec4 mv = modelViewMatrix * vec4(position, 1.0);
                vViewV = -mv.xyz;
                vNormalV = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * mv;
            }
        `,
        fragmentShader: /* glsl */`
            precision highp float;
            uniform vec3 uColor;
            uniform float uOpacity;
            varying float vT;
            varying vec3 vNormalV;
            varying vec3 vViewV;
            void main() {
                float along = pow(clamp(1.0 - vT, 0.0, 1.0), 2.3);
                float edge = pow(abs(dot(normalize(vNormalV), normalize(vViewV))), 1.35);
                float nearFade = smoothstep(0.0, 0.04, vT);
                float a = along * edge * nearFade * uOpacity;
                gl_FragColor = vec4(uColor, a);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
    });
    const beamMeshes = [];
    [-1, 1].forEach((side) => {
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(side * 0.56, 0.86, 2.08);
        beam.rotation.x = 0.055;
        beam.rotation.y = side * 0.045;
        beam.scale.set(3.1, 2.35, 19);
        beam.renderOrder = 4;
        beam.frustumCulled = false;
        beamGroup.add(beam);
        beamMeshes.push(beam);
    });
    const lensGlowMat = new THREE.SpriteMaterial({
        map: glowTex, color: 0xffedc8, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true
    });
    [-0.56, 0.56].forEach((side) => {
        const glow = new THREE.Sprite(lensGlowMat);
        glow.position.set(side, 0.9, 2.22);
        glow.scale.set(2.1, 2.1, 1);
        beamGroup.add(glow);
    });
    let beamOn = false;
    mark('headlights');

    /* ---------------------------------------------------------------------
       Post-processing chain (Medium / High) with HDR target + MSAA
       --------------------------------------------------------------------- */
    const hdrOk = (() => {
        const ext = renderer.extensions;
        return Boolean(ext && (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float')));
    })();
    const rtType = hdrOk ? THREE.HalfFloatType : THREE.UnsignedByteType;

    let sceneRT = null;
    let postScene = null;
    let postCamera = null;
    let postMat = null;

    function disposePost() {
        if (sceneRT) { sceneRT.dispose(); sceneRT = null; }
        if (postMat) { postMat.dispose(); postMat = null; }
        if (postScene) {
            postScene.traverse((obj) => { if (obj.isMesh && obj.geometry) obj.geometry.dispose(); });
            postScene = null;
        }
        postCamera = null;
    }

    function buildPost() {
        disposePost();
        sceneRT = new THREE.WebGLRenderTarget(4, 4, {
            type: rtType,
            depthBuffer: true,
            stencilBuffer: false,
            samples: tier === 2 ? 4 : 2
        });
        sceneRT.texture.minFilter = THREE.LinearFilter;
        sceneRT.texture.magFilter = THREE.LinearFilter;
        sceneRT.texture.generateMipmaps = false;
        postMat = new THREE.ShaderMaterial({
            uniforms: {
                tColor: { value: sceneRT.texture },
                uRes: { value: new THREE.Vector2(4, 4) },
                uTime: { value: 0 },
                uSpeed: { value: 0 },
                uExposure: { value: 1.05 },
                uVignette: { value: 0.34 },
                uGrain: { value: 0.028 }
            },
            vertexShader: /* glsl */`
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = vec4(position.xy, 0.0, 1.0);
                }
            `,
            fragmentShader: /* glsl */`
                precision highp float;
                uniform sampler2D tColor;
                uniform vec2 uRes;
                uniform float uTime, uSpeed, uExposure, uVignette, uGrain;
                varying vec2 vUv;

                float hash12(vec2 p) {
                    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
                    p3 += dot(p3, p3.yzx + 33.33);
                    return fract((p3.x + p3.y) * p3.z);
                }
                vec3 aces(vec3 x) {
                    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
                    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
                }
                vec3 toSRGB(vec3 c) {
                    vec3 lo = c * 12.92;
                    vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
                    return mix(lo, hi, step(vec3(0.0031308), c));
                }
                void main() {
                    vec2 uv = vUv;
                    vec2 c = uv - 0.5;
                    float r2 = dot(c, c);
                    /* restrained radial speed blur, strongest at the frame edges */
                    vec3 col = vec3(0.0);
                    float strength = uSpeed * smoothstep(0.035, 0.34, r2);
                    if (strength > 0.0015) {
                        float total = 0.0;
                        for (int i = 0; i < 6; i++) {
                            float f = float(i) / 5.0;
                            float w = 1.0 - f * 0.62;
                            vec2 suv = c * (1.0 - strength * 0.085 * f) + 0.5;
                            col += texture2D(tColor, suv).rgb * w;
                            total += w;
                        }
                        col /= total;
                    } else {
                        col = texture2D(tColor, uv).rgb;
                    }
                    /* tiny chromatic edge falloff for cinematic glass */
                    if (r2 > 0.16) {
                        vec2 off = c * (r2 - 0.16) * 0.0075;
                        col.r = mix(col.r, texture2D(tColor, uv + off).r, 0.55);
                        col.b = mix(col.b, texture2D(tColor, uv - off).b, 0.55);
                    }
                    col *= uExposure;
                    col = aces(col);
                    /* cinematic grade: cool blue shadows, warm sunlit highlights */
                    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
                    vec3 shadowTint = vec3(0.9, 0.965, 1.075);
                    vec3 highTint = vec3(1.055, 1.005, 0.94);
                    col *= mix(shadowTint, highTint, smoothstep(0.06, 0.72, lum));
                    col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.09);
                    col = clamp(col, 0.0, 1.0);
                    /* soft vignette */
                    float vig = smoothstep(0.1, 0.64, r2);
                    col *= 1.0 - uVignette * vig;
                    /* fine film grain */
                    float n = hash12(gl_FragCoord.xy + vec2(fract(uTime * 7.13) * 131.0, fract(uTime * 3.71) * 71.0));
                    col += (n - 0.5) * uGrain;
                    col = clamp(col, 0.0, 1.0);
                    gl_FragColor = vec4(toSRGB(col), 1.0);
                }
            `,
            depthTest: false,
            depthWrite: false
        });
        postScene = new THREE.Scene();
        const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
        quad.frustumCulled = false;
        postScene.add(quad);
        postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    }
    mark('post-built');

    /* ---------------------------------------------------------------------
       Sizing + quality switches
       --------------------------------------------------------------------- */
    let bufW = 4;
    let bufH = 4;
    let reflW = 4;
    let reflH = 4;

    function reflScale() {
        return tier === 2 ? 0.5 : 0.34;
    }

    function resizeTargets() {
        if (sceneRT) sceneRT.setSize(bufW, bufH);
        if (postMat) postMat.uniforms.uRes.value.set(bufW, bufH);
        const scale = reflScale();
        reflW = Math.max(64, Math.round(bufW * scale));
        reflH = Math.max(64, Math.round(bufH * scale));
        reflectTarget.setSize(reflW, reflH);
        iceOverlayUniforms.uResolution.value.set(bufW, bufH);
    }

    function setSize(w, h, pr) {
        width = Math.max(1, Math.floor(w));
        height = Math.max(1, Math.floor(h));
        pixelRatio = clamp(pr || 1, 0.4, 2.5);
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
        bufW = Math.max(2, Math.round(width * pixelRatio));
        bufH = Math.max(2, Math.round(height * pixelRatio));
        resizeTargets();
        particles.setPixelRatio(pixelRatio);
    }

    let shadowsWanted = true;
    let shadowDirty = true;
    let shadowAnchorX = NaN;
    let shadowAnchorY = NaN;
    let shadowAnchorZ = NaN;
    let lastReflection = false;

    function applyShadowState() {
        const shadows = shadowsWanted && tier >= 1;
        renderer.shadowMap.enabled = shadows;
        sun.castShadow = shadows;
        sun.shadow.needsUpdate = true;
        shadowDirty = true;
    }

    function setShadows(enabled) {
        shadowsWanted = Boolean(enabled);
        applyShadowState();
    }

    function setQuality(nextTier) {
        tier = clamp(Math.round(nextTier), 0, 2);
        const wantSize = tier === 2 ? 2048 : 1024;
        if (sun.shadow.mapSize.x !== wantSize) {
            sun.shadow.mapSize.set(wantSize, wantSize);
            if (sun.shadow.map) {
                sun.shadow.map.dispose();
                sun.shadow.map = null;
            }
            sun.shadow.needsUpdate = true;
        }
        sun.shadow.radius = tier === 2 ? 2.2 : 1.4;
        applyShadowState();
        props.setQuality(tier);
        particles.setQuality(tier);
        if (tier >= 1) buildPost();
        else disposePost();
        resizeTargets();
    }

    function setMotionBlur(enabled) {
        motionBlur = Boolean(enabled);
    }

    /* Compile every material in the scene up front (not just what the menu
       camera sees) so entering the forest or the frozen lake mid-run does not
       stall on a first-use shader compile. */
    function precompile(cam) {
        if (!cam) return;
        renderer.compile(scene, cam);
    }

    /* ---------------------------------------------------------------------
       Per-frame snow spray from tyres
       --------------------------------------------------------------------- */
    let sprayAccum = 0;
    const sprayRnd = mulberry32(4242);
    const _sprayFocus = { x: 0, y: 0, z: 0 };

    function emitSpray(v, dt) {
        const surf = PHYS_SURFACES[v.surface];
        if (!surf) return;
        if (v.speed < 1.1 || surf.spray < 0.05) {
            sprayAccum *= Math.exp(-4 * dt);
            return;
        }
        const fwdX = Math.sin(v.yaw);
        const fwdZ = Math.cos(v.yaw);
        const rightX = -fwdZ;
        const rightZ = fwdX;
        const spin = Math.max(v.wheelSlip, v.drift, v.handbrakeOn ? 0.5 : 0);
        const offroad = v.onRoad ? 1 : 1.35;
        const sprayQuality = tier === 0 ? 0.62 : tier === 1 ? 0.86 : 1.0;
        const rate = surf.spray * (1.6 + v.speed * 0.36) * (0.5 + spin * 2.7) * offroad * sprayQuality;
        sprayAccum += rate * dt;
        let n = Math.floor(sprayAccum);
        if (n > 7) { n = 7; sprayAccum = 0; } else sprayAccum -= n;
        if (n <= 0) return;
        const tint = v.surface === 4 ? 0.5 : v.surface === 5 ? 0.16 : v.surface === 0 ? 0.04 : 0;
        const wheelY = v.y + 0.14;
        const baseFloor = v.surface === 5 ? 0 : v.y + 0.02;
        const strength = clamp(0.35 + spin * 1.1 + surf.spray * 0.35, 0.3, 1.9) * clamp(v.speed / 12, 0.35, 1.2);
        for (let k = 0; k < n; k += 1) {
            const side = (k & 1) === 0 ? 1 : -1;
            const lateral = side * (0.74 + sprayRnd() * 0.16);
            const backDist = 1.42 + sprayRnd() * 0.3;
            const bx = v.x - fwdX * backDist + rightX * lateral;
            const bz = v.z - fwdZ * backDist + rightZ * lateral;
            const floorY = baseFloor === 0 ? groundHeight(bx, bz) : baseFloor;
            const scatter = 0.6 + sprayRnd() * 1.7;
            const vx = v.vx * 0.3 - fwdX * (1.1 + surf.spray * 1.4) * strength
                + rightX * side * scatter + rightX * v.w * 0.45;
            const vz = v.vz * 0.3 - fwdZ * (1.1 + surf.spray * 1.4) * strength
                + rightZ * side * scatter + rightZ * v.w * 0.45;
            const vy = (0.65 + sprayRnd() * 1.5) * (0.55 + spin * 0.9 + surf.spray * 0.35) * clamp(v.speed / 10, 0.3, 1.25);
            const life = 0.32 + sprayRnd() * 0.5;
            const size = (0.17 + sprayRnd() * 0.27) * (0.72 + surf.spray * 0.5) * (1 + spin * 0.35);
            particles.spawn(bx, wheelY + sprayRnd() * 0.12, bz, vx, vy, vz, life, size, 1.55 + sprayRnd() * 0.9, tint, floorY);
        }
    }

    /* ---------------------------------------------------------------------
       Atmosphere — weather + evening blend, sky, fog, lights, environment
       --------------------------------------------------------------------- */
    function paletteMix(out, key, cloud, eve) {
        _cA.setHex(PALETTE.dayClear[key]).lerp(_cB.setHex(PALETTE.dayCloud[key]), cloud);
        _cOut.copy(_cA);
        _cA.setHex(PALETTE.eveClear[key]).lerp(_cB.setHex(PALETTE.eveCloud[key]), cloud);
        out.copy(_cOut).lerp(_cA, eve);
    }

    let envElapsed = 0;
    let hiddenForReflection = false;
    const _camDir = new THREE.Vector3();
    const _camUp = new THREE.Vector3();
    const _planeView = new THREE.Plane();
    const _clipVec = new THREE.Vector4();
    const _clipQ = new THREE.Vector4();

    function updateAtmosphere(dt, time) {
        const k = 1 - Math.exp(-1.0 * dt);
        weather.snow += (weatherTarget.snow - weather.snow) * k;
        weather.cloud += (weatherTarget.cloud - weather.cloud) * k;
        weather.fogNear += (weatherTarget.fogNear - weather.fogNear) * k;
        weather.fogFar += (weatherTarget.fogFar - weather.fogFar) * k;
        weather.windX += (weatherTarget.windX - weather.windX) * k;
        weather.windZ += (weatherTarget.windZ - weather.windZ) * k;
        weather.sunMul += (weatherTarget.sunMul - weather.sunMul) * k;
        weather.hemiMul += (weatherTarget.hemiMul - weather.hemiMul) * k;
        weather.grip += (weatherTarget.grip - weather.grip) * k;
        weather.key = weatherTarget.key;
        weather.label = weatherTarget.label;
        weather.desc = weatherTarget.desc;

        evening += (eveningTarget - evening) * (1 - Math.exp(-0.75 * dt));
        const cloud = clamp(weather.cloud, 0, 1);
        const eve = clamp(evening, 0, 1);

        paletteMix(palette.zenith, 'zenith', cloud, eve);
        paletteMix(palette.horizon, 'horizon', cloud, eve);
        paletteMix(palette.sun, 'sun', cloud, eve);
        paletteMix(palette.cloudLight, 'cloudLight', cloud, eve);
        paletteMix(palette.cloudDark, 'cloudDark', cloud, eve);
        paletteMix(palette.hemiSky, 'hemiSky', cloud, eve);
        paletteMix(palette.hemiGround, 'hemiGround', cloud, eve);
        palette.fog.copy(palette.horizon).lerp(palette.zenith, 0.16 + cloud * 0.1);

        /* Sun position: south-west over the lake, sinking toward dusk. */
        const az = lerp(-2.2, -2.55, eve);
        const el = lerp(30, 6.5, eve) * DEG;
        sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));

        const daylight = lerp(1.0, 0.4, eve);
        sun.color.copy(palette.sun);
        sun.intensity = Math.max(0.12, weather.sunMul * 3.1 * daylight * (1 - cloud * 0.28));
        hemi.color.copy(palette.hemiSky);
        hemi.groundColor.copy(palette.hemiGround);
        hemi.intensity = weather.hemiMul * lerp(0.92, 0.58, eve) * (1 + cloud * 0.06);

        if (scene.fog) {
            scene.fog.color.copy(palette.fog);
            scene.fog.near = weather.fogNear;
            scene.fog.far = weather.fogFar * lerp(1, 0.86, eve);
        }

        skyUniforms.uZenith.value.copy(palette.zenith);
        skyUniforms.uHorizon.value.copy(palette.horizon);
        skyUniforms.uGround.value.copy(palette.fog);
        skyUniforms.uSunColor.value.copy(palette.sun);
        skyUniforms.uSunDir.value.copy(sunDir);
        skyUniforms.uCloudLight.value.copy(palette.cloudLight);
        skyUniforms.uCloudDark.value.copy(palette.cloudDark);
        skyUniforms.uCloud.value = clamp(cloud + weather.snow * 0.3, 0, 1);
        skyUniforms.uStars.value = smoothstep(0.52, 0.95, eve) * (1 - cloud * 0.92) * (1 - clamp(weather.snow, 0, 1) * 0.6);
        skyUniforms.uSunVis.value = clamp((1 - cloud * 0.86) * (1 - clamp(weather.snow, 0, 1) * 0.35), 0, 1);
        skyUniforms.uTime.value = time;

        const exposure = 1.02 + eve * 0.1 + cloud * 0.05;
        renderer.toneMappingExposure = exposure;
        if (postMat) postMat.uniforms.uExposure.value = exposure;

        iceOverlayUniforms.uFogColor.value.copy(palette.fog);
        iceOverlayUniforms.uFogNear.value = weather.fogNear;
        iceOverlayUniforms.uFogFar.value = weather.fogFar * lerp(1, 0.86, eve);
        iceOverlayUniforms.uTime.value = time;

        props.setSnow(clamp(weather.snow * 1.1, 0, 1));

        /* Rebuild the PMREM environment only while lighting is in flux. */
        envElapsed += dt;
        if (envElapsed > 0.45 && (Math.abs(envState.evening - eve) > 0.07 || Math.abs(envState.cloud - cloud) > 0.12)) {
            envElapsed = 0;
            buildEnvMap();
        }

        /* Headlight demand: dusk, heavy cloud and snowfall. */
        const lampTarget = clamp(0.18 + eve * 0.72 + cloud * 0.42 + weather.snow * 0.22, 0, 1);
        lampFactor += (lampTarget - lampFactor) * (1 - Math.exp(-2.2 * dt));
        const active = clamp(lampFactor * 1.15, 0, 1);
        for (let i = 0; i < headSpots.length; i += 1) {
            headSpots[i].intensity = 170 * active;
        }
        beamMat.uniforms.uOpacity.value = 0.16 * active;
        lensGlowMat.opacity = 0.55 * active;
        beamOn = active > 0.04;
        if (!hiddenForReflection) beamGroup.visible = beamOn;
    }

    /* ---------------------------------------------------------------------
       Public setters
       --------------------------------------------------------------------- */
    function setWeather(name) {
        weatherTarget = WEATHER_PRESETS[name] || WEATHER_PRESETS.light;
    }

    function setWeatherImmediate(name) {
        const preset = WEATHER_PRESETS[name] || WEATHER_PRESETS.light;
        weatherTarget = preset;
        Object.assign(weather, preset);
    }

    function setEvening(t) {
        eveningTarget = clamp(t, 0, 1);
    }

    function setEveningImmediate(t) {
        eveningTarget = clamp(t, 0, 1);
        evening = eveningTarget;
    }

    /* ---------------------------------------------------------------------
       Per-frame update
       --------------------------------------------------------------------- */
    function update(dt, time, camera, opts = {}) {
        if (disposed) return;
        updateAtmosphere(dt, time);
        props.update(dt, time);
        const focus = opts.focus || _sprayFocus;
        _sprayFocus.x = focus.x;
        _sprayFocus.y = focus.y;
        _sprayFocus.z = focus.z;
        particles.update(dt, camera, _sprayFocus, weather);

        /* The sun rig follows the car in ~3.5 m steps and the shadow map is only
           re-rendered when the rig actually moves. Between steps the light
           matrices stay fixed, so the cached shadow map remains valid. */
        if (shadowDirty || Math.abs(focus.x - shadowAnchorX) > 3.5 || Math.abs(focus.z - shadowAnchorZ) > 3.5 || Math.abs(focus.y - shadowAnchorY) > 2.5) {
            shadowAnchorX = focus.x;
            shadowAnchorY = focus.y;
            shadowAnchorZ = focus.z;
            sun.target.position.set(focus.x, focus.y, focus.z);
            sun.position.set(
                focus.x + sunDir.x * 150,
                focus.y + sunDir.y * 150,
                focus.z + sunDir.z * 150
            );
            sun.target.updateMatrixWorld();
            sun.updateMatrixWorld();
            shadowDirty = true;
        }

        const h = opts.headlights;
        if (h) {
            headRig.position.set(h.x, h.y, h.z);
            headRig.rotation.y = h.yaw;
        }
        if (postMat) postMat.uniforms.uTime.value = time;
    }

    /* ---------------------------------------------------------------------
       Render: optional planar lake reflection, scene pass, post pass
       --------------------------------------------------------------------- */
    function render(camera, opts = {}) {
        if (disposed) return;
        const prof = opts.profile ? { t0: performance.now() } : null;
        if (shadowDirty) {
            renderer.shadowMap.needsUpdate = true;
            shadowDirty = false;
        }

        camera.getWorldDirection(_camDir);
        const dxL = LAKE.cx - camera.position.x;
        const dzL = LAKE.cz - camera.position.z;
        const dLake = Math.hypot(dxL, dzL) || 1;
        const facing = (dxL * _camDir.x + dzL * _camDir.z) / dLake;
        const wantReflect = tier >= 1 && camera.position.y > ICE_Y + 0.12 && dLake < 360 && facing > -0.35;

        lastReflection = wantReflect;
        if (wantReflect) {
            /* Mirror the camera across the ice sheet. */
            _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
            mirrorCamera.position.set(camera.position.x, 2 * ICE_Y - camera.position.y, camera.position.z);
            mirrorCamera.up.set(_camUp.x, -_camUp.y, _camUp.z);
            mirrorCamera.lookAt(
                camera.position.x + _camDir.x * 8,
                2 * ICE_Y - (camera.position.y + _camDir.y * 8),
                camera.position.z + _camDir.z * 8
            );
            const camFov = camera.isPerspectiveCamera ? camera.fov : 58;
            mirrorCamera.fov = camFov;
            mirrorCamera.aspect = camera.aspect;
            mirrorCamera.near = camera.near;
            mirrorCamera.far = camera.far;
            mirrorCamera.updateProjectionMatrix();
            mirrorCamera.updateMatrixWorld(true);
            mirrorCamera.matrixWorldInverse.copy(mirrorCamera.matrixWorld).invert();

            /* Oblique near plane on the ice sheet (Lengyel's method): clips
               everything under the lake in clip space, so materials never need
               clipping-plane shader variants and the first lake view does not
               trigger a recompile stall. */
            _planeView.copy(reflectPlane).applyMatrix4(mirrorCamera.matrixWorldInverse);
            _clipVec.set(_planeView.normal.x, _planeView.normal.y, _planeView.normal.z, _planeView.constant);
            const pm = mirrorCamera.projectionMatrix.elements;
            _clipQ.x = (Math.sign(_clipVec.x) + pm[8]) / pm[0];
            _clipQ.y = (Math.sign(_clipVec.y) + pm[9]) / pm[5];
            _clipQ.z = -1.0;
            _clipQ.w = (1.0 + pm[10]) / pm[14];
            _clipVec.multiplyScalar(2.0 / _clipVec.dot(_clipQ));
            pm[2] = _clipVec.x;
            pm[6] = _clipVec.y;
            pm[10] = _clipVec.z + 1.0 - 0.002;
            pm[14] = _clipVec.w;
            mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert();

            iceOverlay.visible = false;
            particles.group.visible = false;
            hiddenForReflection = true;
            beamGroup.visible = false;
            renderer.setRenderTarget(reflectTarget);
            renderer.render(scene, mirrorCamera);
            renderer.setRenderTarget(null);
            hiddenForReflection = false;
            beamGroup.visible = beamOn;
            particles.group.visible = true;
            iceOverlay.visible = true;
        } else {
            iceOverlay.visible = false;
        }

        if (prof) { prof.tReflect = performance.now(); }
        if (tier >= 1 && postScene && sceneRT) {
            renderer.setRenderTarget(sceneRT);
            renderer.render(scene, camera);
            if (prof) { prof.tScene = performance.now(); }
            renderer.setRenderTarget(null);
            postMat.uniforms.tColor.value = sceneRT.texture;
            postMat.uniforms.uSpeed.value = motionBlur ? clamp(opts.speedBlur || 0, 0, 1) : 0;
            renderer.render(postScene, postCamera);
            if (prof) { prof.tPost = performance.now(); }
        } else {
            renderer.setRenderTarget(null);
            renderer.render(scene, camera);
            if (prof) { prof.tScene = performance.now(); prof.tPost = prof.tScene; }
        }
        if (prof) {
            console.info('[Snow Rally] first render pass ms', {
                reflect: Math.round(prof.tReflect - prof.t0),
                scene: Math.round(prof.tScene - prof.tReflect),
                post: Math.round(prof.tPost - prof.tScene)
            });
        }
    }

    /* ---------------------------------------------------------------------
       Snow burst on snowbank impact
       --------------------------------------------------------------------- */
    function impactBurst(x, y, z, strength, nx, nz, vx = 0, vz = 0) {
        const s = clamp(strength / 9, 0.2, 1.4);
        const count = Math.min(30, 8 + Math.floor(strength * 3.2));
        particles.burst(x, y + 0.15, z, count, s, nx, nz, vx * 0.5, vz * 0.5, 0, y - 0.7);
        particles.burst(x, y + 0.1, z, Math.max(3, Math.floor(count * 0.45)), s * 0.85, nx, nz, vx * 0.3, vz * 0.3, 0.08, y - 0.7);
    }

    /* ---------------------------------------------------------------------
       Disposal
       --------------------------------------------------------------------- */
    function disposeTextures(bundle) {
        if (!bundle) return;
        Object.keys(bundle).forEach((key) => {
            const value = bundle[key];
            if (value && value.isTexture) value.dispose();
        });
    }

    function dispose() {
        if (disposed) return;
        disposed = true;
        scene.remove(headRig);
        beamGeo.dispose();
        beamMat.dispose();
        lensGlowMat.dispose();
        headSpots.forEach((spot) => { if (typeof spot.dispose === 'function') spot.dispose(); });
        props.dispose();
        particles.dispose();
        disposePost();
        if (envRT) { envRT.dispose(); envRT = null; }
        reflectTarget.dispose();
        terrainGeo.dispose();
        terrainMat.dispose();
        roadGeometries.forEach((geo) => geo.dispose());
        Object.keys(roadMats).forEach((key) => roadMats[key].dispose());
        snowbankGeo.dispose();
        snowbankMat.dispose();
        lakeGeo.dispose();
        iceBaseMat.dispose();
        iceOverlayMat.dispose();
        skyMesh.geometry.dispose();
        skyMaterial.dispose();
        glowTex.dispose();
        disposeTextures(snowSet);
        disposeTextures(bankSet);
        disposeTextures(iceSet);
        disposeTextures(roadMaps);
        bankNormal.dispose();
        if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
        pmrem.dispose();
        renderer.renderLists.dispose();
        renderer.dispose();
    }

    /* ---------------------------------------------------------------------
       Boot: establish light-snow atmosphere and build the first env map
       --------------------------------------------------------------------- */
    setWeatherImmediate('light');
    setEveningImmediate(0.24);
    setQuality(tier);
    mark('quality-applied');
    updateAtmosphere(0.016, 0);
    mark('atmosphere');
    buildEnvMap();
    mark('envmap');

    return {
        bootProfile,
        renderer,
        scene,
        weather,
        props,
        particles,
        groundHeight,
        render,
        update,
        emitSpray,
        impactBurst,
        setSize,
        setQuality,
        setShadows,
        precompile,
        setWeather,
        setWeatherImmediate,
        setEvening,
        setEveningImmediate,
        setMotionBlur,
        dispose,
        WX: WEATHER_PRESETS,
        get tier() { return tier; },
        get evening() { return evening; },
        get lampFactor() { return lampFactor; },
        get iceY() { return ICE_Y; },
        get bufferSize() { return { width: bufW, height: bufH }; },
        get reflectionActive() { return lastReflection; }
    };
}
