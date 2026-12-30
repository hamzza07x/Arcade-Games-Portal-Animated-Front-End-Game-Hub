/* ==========================================================================
   SNOW RALLY — set dressing
   Designed placement along the circuit: snow-laden pine forest, lakeside
   boulders, rally delineator poles, timber guardrails on the ice causeway
   and corner exits, eight checkpoint arches plus the start/finish gantry,
   chevron and warning boards, and a small alpine service village.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';
import {
    mulberry32, clamp, smoothstep, lerp,
    canvasTexture, createWoodTexture, createGateBannerTexture, createChevronTexture,
    createWarningTexture, createGlowTexture, createWindowTexture
} from './textures.js';
import { LAKE, lakeEllipse, ROAD_HALF } from './track.js';

/* --------------------------------------------------------------------------
   Geometry merge helper — bakes many primitives into one vertex-coloured mesh
   -------------------------------------------------------------------------- */

const _m4 = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

function compose(px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    _e.set(rx, ry, rz);
    _q.setFromEuler(_e);
    _v.set(px, py, pz);
    _s.set(sx, sy, sz);
    return new THREE.Matrix4().compose(_v, _q, _s);
}

function mergeColored(parts) {
    const positions = [];
    const normals = [];
    const colors = [];
    parts.forEach(({ geo, matrix, color }) => {
        const g = geo.index ? geo.toNonIndexed() : geo.clone();
        if (matrix) g.applyMatrix4(matrix);
        const pos = g.getAttribute('position');
        const nrm = g.getAttribute('normal');
        for (let i = 0; i < pos.count; i += 1) {
            positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
            normals.push(nrm.getX(i), nrm.getY(i), nrm.getZ(i));
            colors.push(color.r, color.g, color.b);
        }
        g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    out.computeBoundingSphere();
    return out;
}

const _color = new THREE.Color();

/* Cabins and huts are authored as "p metres after the start line, lat metres
   to the right of the direction of travel". The village hugs the opening
   straight; two lone barns sit on the ridge and the descent. */
const CABIN_SPOTS = [
    { p: -15, lat: 10.6, w: 3.6, d: 3.2, h: 2.4, hut: true },
    { p: 18, lat: 15.0, w: 7.2, d: 5.4, h: 3.1, accent: 0xff6a3d },
    { p: 45, lat: 17.2, w: 6.0, d: 5.0, h: 2.8, accent: 0x8fe9ff },
    { p: 70, lat: 15.6, w: 8.2, d: 5.8, h: 3.3, accent: 0xffb347 },
    { p: 98, lat: 18.0, w: 5.6, d: 4.6, h: 2.7, accent: 0x8fe9ff },
    { p: 32, lat: -16.0, w: 6.4, d: 5.2, h: 2.9, accent: 0xffb347 },
    { p: 82, lat: -17.0, w: 5.4, d: 4.8, h: 2.7, accent: 0xff6a3d },
    { p: 1468, lat: 15.4, w: 6.8, d: 5.2, h: 3.0, accent: 0x8fe9ff },
    { p: 1832, lat: -16.0, w: 7.4, d: 5.4, h: 3.1, accent: 0xffb347 }
];

export function createProps({ scene, track, groundHeight, textures, quality = 2 }) {
    const group = new THREE.Group();
    group.name = 'props';
    scene.add(group);

    const disposables = [];
    const trackRes = (resource) => {
        disposables.push(resource);
        return resource;
    };
    const rnd = mulberry32(20261228);
    const near = { i: 0, s: 0, frac: 0, lat: 0, y: 0, tx: 1, tz: 0, rx: 0, rz: 1, slope: 0, dist: 0 };
    const L = track.L;
    const N = track.N;
    const fracToIdx = (f) => ((Math.round(f * N) % N) + N) % N;

    /* ---------------------------------------------------------------------
       Pine forest — one instanced mesh, vertex-coloured trunk + snow-capped tiers
       --------------------------------------------------------------------- */
    const pineGeo = (() => {
        const parts = [];
        const brown = new THREE.Color(0x4b3626);
        parts.push({ geo: new THREE.CylinderGeometry(0.13, 0.24, 1.9, 6, 1), matrix: compose(0, 0.75, 0), color: brown });
        const tiers = [
            { y: 1.05, r: 1.92, h: 2.0, green: 0x1d3a31 },
            { y: 2.3, r: 1.52, h: 1.8, green: 0x224439 },
            { y: 3.42, r: 1.12, h: 1.6, green: 0x294f41 },
            { y: 4.5, r: 0.72, h: 1.35, green: 0x315a49 }
        ];
        const snowA = new THREE.Color(0xe6f0fa);
        const snowB = new THREE.Color(0xf2f7fd);
        tiers.forEach((tier, index) => {
            const green = new THREE.Color(tier.green);
            parts.push({
                geo: new THREE.ConeGeometry(tier.r, tier.h, 7, 1, false),
                matrix: compose(0, tier.y + tier.h / 2, 0),
                color: green
            });
            parts.push({
                geo: new THREE.ConeGeometry(tier.r * 0.7, tier.h * 0.72, 7, 1, false),
                matrix: compose(0, tier.y + tier.h * 0.28 + (tier.h * 0.72) / 2, 0),
                color: index < 2 ? snowA : snowB
            });
        });
        return mergeColored(parts);
    })();
    const pineMat = trackRes(new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.88, metalness: 0.0, envMapIntensity: 0.45
    }));
    const treeTransforms = [];
    const treeColors = [];

    function addTree(x, z, scale, slim, tintSeed) {
        const y = groundHeight(x, z);
        const rot = tintSeed * Math.PI * 2;
        const sy = scale * (1.05 + tintSeed * 0.22);
        const sx = scale * (slim ? 0.62 : 1.0);
        treeTransforms.push({ x, y: y - 0.25, z, rot, sx, sy, sz: sx });
        const g = 0.86 + tintSeed * 0.16;
        treeColors.push(g * 0.98, g, g * 1.03);
    }

    const startS = track.startS;
    const pOf = (s) => ((s - startS) % L + L) % L;
    const atP = (p) => {
        const i = ((Math.round(startS + p) % N) + N) % N;
        return { i, x: track.x[i], z: track.z[i], y: track.y[i], tx: track.tx[i], tz: track.tz[i], rx: track.rx[i], rz: track.rz[i] };
    };
    const spots = CABIN_SPOTS.map((spot) => {
        const a = atP(spot.p);
        const x = a.x + a.rx * spot.lat;
        const z = a.z + a.rz * spot.lat;
        const yaw = Math.atan2(a.tx, a.tz) + (spot.lat > 0 ? Math.PI / 2 : -Math.PI / 2);
        return { ...spot, x, z, yaw, radius: Math.hypot(spot.w, spot.d) * 0.5 + 3.6 };
    });
    const nearSpot = (x, z) => {
        for (let k = 0; k < spots.length; k += 1) {
            const spot = spots[k];
            if (Math.hypot(x - spot.x, z - spot.z) < spot.radius + 2.2) return true;
        }
        return false;
    };

    /* Roadside belts: uphill and downhill rows flanking the route. */
    for (let s = 0; s < N; s += 4) {
        const p = pOf(s);
        if (p < 34 || p > L - 26) continue; // keep the village clearing open
        for (let side = -1; side <= 1; side += 2) {
            if (rnd() > 0.66) continue;
            const rows = 1 + (rnd() > 0.55 ? 1 : 0) + (rnd() > 0.82 ? 1 : 0);
            for (let r = 0; r < rows; r += 1) {
                const lat = side * (8.2 + r * 4.6 + rnd() * 3.6);
                const jitter = (rnd() - 0.5) * 3.4;
                const sIdx = (s + Math.round(jitter) + N) % N;
                const x = track.x[sIdx] + track.rx[sIdx] * lat + (rnd() - 0.5) * 2;
                const z = track.z[sIdx] + track.rz[sIdx] * lat + (rnd() - 0.5) * 2;
                if (lakeEllipse(x, z) < 1.12) continue;
                const nr = track.nearest(x, z, near);
                if (nr.dist < 7.6) continue;
                if (pOf(nr.s) < 112 && Math.abs(nr.lat) < 26) continue;
                if (nearSpot(x, z)) continue;
                addTree(x, z, 0.85 + rnd() * 0.95, rnd() > 0.72, rnd());
            }
        }
    }
    const roadsideCount = treeTransforms.length;

    /* Forest patches across the valley and lower mountain slopes. */
    const clusters = 26;
    for (let c = 0; c < clusters; c += 1) {
        const ang = rnd() * Math.PI * 2;
        const rad = 120 + rnd() * 240;
        const cx = Math.cos(ang) * rad;
        const cz = Math.sin(ang) * rad * 0.9 - 10;
        const count = 16 + Math.floor(rnd() * 22);
        for (let k = 0; k < count; k += 1) {
            const a = rnd() * Math.PI * 2;
            const d = Math.sqrt(rnd()) * 34;
            const x = cx + Math.cos(a) * d;
            const z = cz + Math.sin(a) * d;
            if (Math.abs(x) > 420 || Math.abs(z) > 420) continue;
            if (lakeEllipse(x, z) < 1.14) continue;
            const nr = track.nearest(x, z, near);
            if (nr.dist < 8.6) continue;
            const p = pOf(nr.s);
            if (p < 34 || p > L - 26) continue;
            if (p < 112 && Math.abs(nr.lat) < 26) continue;
            if (nearSpot(x, z)) continue;
            addTree(x, z, 0.9 + rnd() * 1.05, rnd() > 0.65, rnd());
        }
    }
    const maxTrees = treeTransforms.length;
    const trees = new THREE.InstancedMesh(pineGeo, pineMat, maxTrees);
    trees.name = 'pines';
    const dummy = new THREE.Object3D();
    treeTransforms.forEach((t, i) => {
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.set(t.sx, t.sy, t.sz);
        dummy.updateMatrix();
        trees.setMatrixAt(i, dummy.matrix);
        trees.setColorAt(i, _color.setRGB(treeColors[i * 3], treeColors[i * 3 + 1], treeColors[i * 3 + 2]));
    });
    trees.instanceMatrix.needsUpdate = true;
    if (trees.instanceColor) trees.instanceColor.needsUpdate = true;
    trees.castShadow = true;
    trees.receiveShadow = true;
    trees.frustumCulled = false;
    group.add(trees);
    trackRes(pineGeo);
    trackRes(pineMat);

    /* ---------------------------------------------------------------------
       Rocks — snow-dusted boulders along lake shore and steep verges
       --------------------------------------------------------------------- */
    const rockGeo = (() => {
        const ico = new THREE.IcosahedronGeometry(1, 0);
        const base = ico.index ? ico.toNonIndexed() : ico;
        const pos = base.getAttribute('position');
        const colors = new Float32Array(pos.count * 3);
        const rock = new THREE.Color(0x767c85);
        const rockDark = new THREE.Color(0x555b64);
        const snow = new THREE.Color(0xe9f1f9);
        const c = new THREE.Color();
        const rr = mulberry32(777);
        for (let i = 0; i < pos.count; i += 3) {
            const ny = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
            const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
            const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
            /* deterministic lumpy displacement per face */
            const disp = 0.82 + rr() * 0.34;
            for (let k = 0; k < 3; k += 1) {
                pos.setXYZ(i + k, cx + (pos.getX(i + k) - cx) * disp, (ny < -0.2 ? -0.75 : 1) * pos.getY(i + k) * disp, cz + (pos.getZ(i + k) - cz) * disp);
            }
            const snowiness = smoothstep(0.05, 0.62, ny) * (0.7 + rr() * 0.3);
            c.copy(rr() > 0.5 ? rock : rockDark).lerp(snow, snowiness);
            for (let k = 0; k < 3; k += 1) {
                colors[(i + k) * 3] = c.r;
                colors[(i + k) * 3 + 1] = c.g;
                colors[(i + k) * 3 + 2] = c.b;
            }
        }
        base.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        base.computeVertexNormals();
        return base;
    })();
    /* Non-indexed icosahedron faces already carry per-face normals, so no
       flatShading flag is needed (it would only add a shader variant). */
    const rockMat = trackRes(new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: 0.93, metalness: 0.02, envMapIntensity: 0.35
    }));
    const rockList = [];
    /* Lakeside boulders */
    for (let k = 0; k < 46; k += 1) {
        const a = rnd() * Math.PI * 2;
        const e = 0.98 + rnd() * 0.2;
        const x = LAKE.cx + Math.cos(a) * LAKE.rx * 1.2 * e;
        const z = LAKE.cz + Math.sin(a) * LAKE.rz * 1.22 * e;
        const nr = track.nearest(x, z, near);
        if (nr.dist < 8.5) continue;
        rockList.push({ x, z, s: 0.5 + rnd() * rnd() * 3.0, rot: rnd() * 6.28 });
    }
    /* Verge boulders */
    for (let k = 0; k < 150; k += 1) {
        const s = Math.floor(rnd() * N);
        const side = rnd() > 0.5 ? 1 : -1;
        const lat = side * (7.2 + rnd() * 12);
        const x = track.x[s] + track.rx[s] * lat;
        const z = track.z[s] + track.rz[s] * lat;
        if (lakeEllipse(x, z) > 0.9 && lakeEllipse(x, z) < 1.2 && rnd() > 0.4) continue;
        const p = pOf(s);
        if (p < 30 || p > L - 24) continue;
        rockList.push({ x, z, s: 0.35 + rnd() * rnd() * 2.1, rot: rnd() * 6.28 });
    }
    const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockList.length);
    rocks.name = 'rocks';
    rockList.forEach((r, i) => {
        dummy.position.set(r.x, groundHeight(r.x, r.z) + r.s * 0.18, r.z);
        dummy.rotation.set((rnd() - 0.5) * 0.5, r.rot, (rnd() - 0.5) * 0.5);
        dummy.scale.set(r.s, r.s * (0.62 + rnd() * 0.3), r.s * (0.8 + rnd() * 0.3));
        dummy.updateMatrix();
        rocks.setMatrixAt(i, dummy.matrix);
    });
    rocks.instanceMatrix.needsUpdate = true;
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    rocks.frustumCulled = false;
    group.add(rocks);
    trackRes(rockGeo);
    trackRes(rockMat);

    /* ---------------------------------------------------------------------
       Rally delineator poles — white shafts with orange band, both shoulders
       --------------------------------------------------------------------- */
    const poleGeo = (() => {
        const white = new THREE.Color(0xf1f5f8);
        const orange = new THREE.Color(0xff7a36);
        return mergeColored([
            { geo: new THREE.CylinderGeometry(0.042, 0.055, 1.55, 5, 1), matrix: compose(0, 0.7, 0), color: white },
            { geo: new THREE.CylinderGeometry(0.062, 0.062, 0.3, 5, 1), matrix: compose(0, 1.18, 0), color: orange }
        ]);
    })();
    const poleMat = trackRes(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05 }));
    const polePositions = [];
    for (let i = 0; i < N; i += 12) {
        for (let side = -1; side <= 1; side += 2) {
            const lat = side * (ROAD_HALF + 0.82);
            polePositions.push({
                x: track.x[i] + track.rx[i] * lat,
                z: track.z[i] + track.rz[i] * lat,
                y: track.y[i] + 0.42,
                tiltX: (rnd() - 0.5) * 0.1,
                tiltZ: (rnd() - 0.5) * 0.12,
                rot: rnd() * 6.28
            });
        }
    }
    const poles = new THREE.InstancedMesh(poleGeo, poleMat, polePositions.length);
    poles.name = 'delineators';
    polePositions.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.tiltX, p.rot, p.tiltZ);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poles.setMatrixAt(i, dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    poles.castShadow = false;
    poles.frustumCulled = false;
    group.add(poles);
    trackRes(poleGeo);
    trackRes(poleMat);

    /* ---------------------------------------------------------------------
       Timber guardrails — lake causeway + outside of the sharp corners
       --------------------------------------------------------------------- */
    const woodTex = trackRes(createWoodTexture());
    woodTex.repeat.set(1.4, 1);
    const rail = { posts: [], beams: [], caps: [] };
    const railSegments = [];
    /* Causeway rails on both sides of the frozen lake crossing. */
    for (let i = track.lakeStartIdx - 16; i <= track.lakeEndIdx + 16; i += 2.3) {
        for (let side = -1; side <= 1; side += 2) railSegments.push({ i, side });
    }
    /* Outside rails on the corner complexes. */
    const cornerZones = [
        [548, 624, 'mixed'], [658, 722, 'mixed'], [1048, 1088, 'left'],
        [1103, 1162, 'left'], [1264, 1350, 'right']
    ];
    cornerZones.forEach(([a, b, mode]) => {
        for (let i = a; i <= b; i += 2.3) {
            let side;
            if (mode === 'mixed') {
                const ia = Math.max(0, Math.round(i) - 4);
                const ib = Math.min(N - 1, Math.round(i) + 4);
                let dh = Math.atan2(track.tx[ib], track.tz[ib]) - Math.atan2(track.tx[ia], track.tz[ia]);
                while (dh > Math.PI) dh -= Math.PI * 2;
                while (dh < -Math.PI) dh += Math.PI * 2;
                side = dh > 0 ? 1 : -1; // left turn -> outside is the right shoulder
            } else {
                side = mode === 'left' ? 1 : -1;
            }
            railSegments.push({ i, side });
        }
    });
    railSegments.forEach(({ i, side }) => {
        const idxF = ((i % N) + N) % N;
        const i0 = Math.floor(idxF);
        const i1 = (i0 + 1) % N;
        const sMix = idxF - i0;
        const cx = track.x[i0] + (track.x[i1] - track.x[i0]) * sMix;
        const cz = track.z[i0] + (track.z[i1] - track.z[i0]) * sMix;
        const cy = track.y[i0] + (track.y[i1] - track.y[i0]) * sMix;
        const tx = track.tx[i0];
        const tz = track.tz[i0];
        const rx = track.rx[i0];
        const rz = track.rz[i0];
        const lat = side * (ROAD_HALF + 0.72);
        const yaw = Math.atan2(tx, tz);
        const px = cx + rx * lat;
        const pz = cz + rz * lat;
        const py = cy + 0.5;
        /* rail beams run along the tangent */
        rail.beams.push({ x: px + tx * 1.15, y: py + 0.52, z: pz + tz * 1.15, yaw, len: 2.42 });
        rail.caps.push({ x: px + tx * 1.15, y: py + 0.64, z: pz + tz * 1.15, yaw, len: 2.42 });
        /* posts sit at the segment start */
        rail.posts.push({ x: px, y: py, z: pz, yaw });
    });
    const postGeo = trackRes(new THREE.BoxGeometry(0.15, 1.2, 0.15));
    const beamGeo = trackRes(new THREE.BoxGeometry(0.1, 0.17, 1));
    const capGeo = trackRes(new THREE.BoxGeometry(0.14, 0.07, 1));
    const railWoodMat = trackRes(new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb59c86, roughness: 0.82 }));
    const railSnowMat = trackRes(new THREE.MeshStandardMaterial({ color: 0xedf4fb, roughness: 0.9 }));
    const postMesh = new THREE.InstancedMesh(postGeo, railWoodMat, rail.posts.length);
    const beamMesh = new THREE.InstancedMesh(beamGeo, railWoodMat, rail.beams.length);
    const capMesh = new THREE.InstancedMesh(capGeo, railSnowMat, rail.caps.length);
    rail.posts.forEach((p, i) => {
        dummy.position.set(p.x, p.y + 0.1, p.z);
        dummy.rotation.set(0, p.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        postMesh.setMatrixAt(i, dummy.matrix);
    });
    rail.beams.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.yaw, 0);
        dummy.scale.set(1, 1, p.len);
        dummy.updateMatrix();
        beamMesh.setMatrixAt(i, dummy.matrix);
    });
    rail.caps.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.yaw, 0);
        dummy.scale.set(1, 1, p.len);
        dummy.updateMatrix();
        capMesh.setMatrixAt(i, dummy.matrix);
    });
    [postMesh, beamMesh, capMesh].forEach((mesh) => {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        group.add(mesh);
    });

    /* ---------------------------------------------------------------------
       Checkpoint arches + start/finish gantry
       --------------------------------------------------------------------- */
    const gateWoodMat = trackRes(new THREE.MeshStandardMaterial({ map: woodTex, color: 0x8a7059, roughness: 0.82 }));
    const gateDarkMat = trackRes(new THREE.MeshStandardMaterial({ color: 0x14202b, roughness: 0.52, metalness: 0.35 }));
    const gateSnowMat = trackRes(new THREE.MeshStandardMaterial({ color: 0xf1f6fc, roughness: 0.9 }));
    const glowTex = trackRes(createGlowTexture());
    const unitBox = trackRes(new THREE.BoxGeometry(1, 1, 1));
    const unitPlane = trackRes(new THREE.PlaneGeometry(1, 1));

    const snowBits = [];
    const addSnowBit = (parent, w, h, d, px, py, pz) => {
        const mesh = new THREE.Mesh(unitBox, gateSnowMat);
        mesh.scale.set(w, h, d);
        mesh.position.set(px, py, pz);
        mesh.castShadow = false;
        parent.add(mesh);
        snowBits.push(mesh);
        return mesh;
    };

    const checkerTex = (() => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        for (let y = 0; y < 8; y += 1) {
            for (let x = 0; x < 2; x += 1) {
                ctx.fillStyle = (x + y) % 2 === 0 ? '#eef3f8' : '#151b22';
                ctx.fillRect(x * 32, y * 32, 32, 32);
            }
        }
        return canvasTexture(canvas, { anisotropy: 4 });
    })();
    trackRes(checkerTex);
    const checkerMat = trackRes(new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.6 }));

    const GATE_STATES = {
        idle: { color: 0x8fb4cc, emissive: 0x4e7d9e, intensity: 0.55, glow: 0.1 },
        next: { color: 0xffc266, emissive: 0xff9a26, intensity: 2.8, glow: 0.9 },
        passed: { color: 0xaef1ff, emissive: 0x46d2ff, intensity: 2.0, glow: 0.6 },
        missed: { color: 0xff7a6a, emissive: 0xff2e1c, intensity: 2.2, glow: 0.65 }
    };
    const gates = [];

    function makeGate({ x, y, z, yaw, halfWidth, title, subtitle, accent, dark, isStart }) {
        const wrap = new THREE.Group();
        wrap.position.set(x, y, z);
        wrap.rotation.y = yaw + Math.PI; // local +Z faces oncoming traffic
        wrap.name = isStart ? 'startGate' : `gate-${title}`;
        const postX = halfWidth + (isStart ? 0.95 : 0.86);
        const postH = isStart ? 5.5 : 4.55;
        const postMat = isStart ? gateDarkMat : gateWoodMat;

        [-1, 1].forEach((side) => {
            const post = new THREE.Mesh(unitBox, postMat);
            post.scale.set(isStart ? 0.42 : 0.24, postH + 0.3, isStart ? 0.42 : 0.24);
            post.position.set(side * postX, postH / 2 - 0.15, 0);
            post.castShadow = true;
            wrap.add(post);
            const foot = new THREE.Mesh(unitBox, gateDarkMat);
            foot.scale.set(0.72, 0.36, 0.72);
            foot.position.set(side * postX, 0.14, 0);
            foot.castShadow = true;
            wrap.add(foot);
            if (isStart) {
                const sleeve = new THREE.Mesh(unitBox, checkerMat);
                sleeve.scale.set(0.46, 4.6, 0.46);
                sleeve.position.set(side * postX, 2.5, 0);
                wrap.add(sleeve);
            }
            addSnowBit(wrap, isStart ? 0.52 : 0.34, 0.1, isStart ? 0.52 : 0.34, side * postX, postH + 0.04, 0);
        });

        const bannerW = postX * 2 - (isStart ? 0.2 : 0.16);
        const bannerH = isStart ? 1.24 : 0.98;
        const bannerY = isStart ? 4.86 : 4.08;
        const beamY = bannerY + bannerH / 2 + 0.1;

        const beam = new THREE.Mesh(unitBox, gateDarkMat);
        beam.scale.set(bannerW + 0.5, 0.18, 0.3);
        beam.position.set(0, beamY, 0);
        beam.castShadow = true;
        wrap.add(beam);
        addSnowBit(wrap, bannerW + 0.56, 0.09, 0.36, 0, beamY + 0.135, 0);

        const core = new THREE.Mesh(unitBox, gateDarkMat);
        core.scale.set(bannerW, bannerH, 0.1);
        core.position.set(0, bannerY, 0);
        core.castShadow = true;
        wrap.add(core);

        const bannerTex = trackRes(createGateBannerTexture(title, subtitle, accent, dark));
        const bannerMat = trackRes(new THREE.MeshStandardMaterial({
            map: bannerTex, emissiveMap: bannerTex, emissive: 0xffffff, emissiveIntensity: 0.34,
            roughness: 0.5, metalness: 0.05
        }));
        const front = new THREE.Mesh(unitPlane, bannerMat);
        front.scale.set(bannerW - 0.04, bannerH - 0.04, 1);
        front.position.set(0, bannerY, 0.058);
        wrap.add(front);

        const backTex = canvasTexture((() => {
            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 96;
            const ctx = canvas.getContext('2d');
            const grad = ctx.createLinearGradient(0, 0, 512, 0);
            grad.addColorStop(0, dark);
            grad.addColorStop(0.5, '#123a55');
            grad.addColorStop(1, dark);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 512, 96);
            ctx.fillStyle = accent;
            ctx.fillRect(0, 0, 512, 9);
            ctx.fillRect(0, 87, 512, 9);
            ctx.fillStyle = '#eaf4fb';
            ctx.font = '800 30px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('SNOW RALLY', 256, 50);
            return canvas;
        })(), { repeat: false, anisotropy: 4 });
        trackRes(backTex);
        const backMat = trackRes(new THREE.MeshStandardMaterial({
            map: backTex, emissiveMap: backTex, emissive: 0xffffff, emissiveIntensity: 0.26, roughness: 0.55
        }));
        const back = new THREE.Mesh(unitPlane, backMat);
        back.scale.set(bannerW - 0.04, bannerH - 0.04, 1);
        back.position.set(0, bannerY, -0.058);
        back.rotation.y = Math.PI;
        wrap.add(back);

        const lampMat = trackRes(new THREE.MeshStandardMaterial({
            color: 0x8fb4cc, emissive: 0x4e7d9e, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.1
        }));
        const lamp = new THREE.Mesh(unitBox, lampMat);
        lamp.scale.set(isStart ? 0.9 : 0.62, 0.24, 0.34);
        lamp.position.set(0, beamY + 0.32, 0);
        wrap.add(lamp);
        const lampCap = new THREE.Mesh(unitBox, gateDarkMat);
        lampCap.scale.set(isStart ? 1.0 : 0.72, 0.1, 0.42);
        lampCap.position.set(0, beamY + 0.49, 0);
        wrap.add(lampCap);
        addSnowBit(wrap, isStart ? 1.04 : 0.76, 0.08, 0.46, 0, beamY + 0.56, 0);

        const glowMat = trackRes(new THREE.SpriteMaterial({
            map: glowTex, color: 0xffc266, transparent: true, opacity: 0.3,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
        const glow = new THREE.Sprite(glowMat);
        glow.scale.set(isStart ? 6.0 : 4.4, isStart ? 6.0 : 4.4, 1);
        glow.position.set(0, beamY + 0.32, 0.25);
        wrap.add(glow);

        group.add(wrap);
        const gate = { group: wrap, lampMat, glowMat, state: 'idle', baseIntensity: 0.55, baseGlow: 0.1, isStart };
        return gate;
    }

    /* index 0 = start/finish gantry, 1..8 = checkpoints */
    {
        const sg = makeGate({
            x: track.x[track.startIdx], y: track.y[track.startIdx], z: track.z[track.startIdx],
            yaw: Math.atan2(track.tx[track.startIdx], track.tz[track.startIdx]),
            halfWidth: ROAD_HALF + 0.45,
            title: 'SNOW RALLY', subtitle: 'START · FINISH — MOUNTAIN CIRCUIT',
            accent: '#ffb347', dark: '#0a1f31', isStart: true
        });
        gates.push(sg);
        track.gates.forEach((g) => {
            const accent = g.index % 2 === 0 ? '#8fe9ff' : '#ffb347';
            gates.push(makeGate({
                x: g.x, y: g.y, z: g.z, yaw: Math.atan2(g.tx, g.tz), halfWidth: g.halfWidth,
                title: `CHECKPOINT ${g.label}`, subtitle: `GATE ${g.label} · MOUNTAIN CIRCUIT`,
                accent, dark: '#0b2234', isStart: false
            }));
        });
    }

    function setGateState(index, state) {
        const gate = gates[index];
        if (!gate) return;
        const cfg = GATE_STATES[state] || GATE_STATES.idle;
        gate.state = cfg === GATE_STATES.next ? 'next' : (GATE_STATES[state] ? state : 'idle');
        gate.lampMat.color.setHex(cfg.color);
        gate.lampMat.emissive.setHex(cfg.emissive);
        gate.lampMat.emissiveIntensity = cfg.intensity;
        gate.baseIntensity = cfg.intensity;
        gate.baseGlow = cfg.glow;
        gate.glowMat.color.setHex(cfg.color);
        gate.glowMat.opacity = cfg.glow;
    }

    /* ---------------------------------------------------------------------
       Chevron boards and warning signs
       --------------------------------------------------------------------- */
    const signTexLeft = trackRes(createChevronTexture(-1));
    const signTexRight = trackRes(createChevronTexture(1));
    const makeBoardMat = (tex, glow = 0.22) => trackRes(new THREE.MeshStandardMaterial({
        map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: glow, roughness: 0.55
    }));
    const chevronMats = { left: makeBoardMat(signTexLeft), right: makeBoardMat(signTexRight) };
    const warnMats = {
        ice: makeBoardMat(trackRes(createWarningTexture('ice')), 0.3),
        hairpin: makeBoardMat(trackRes(createWarningTexture('hairpin')), 0.16),
        hairpinLeft: makeBoardMat(trackRes(createWarningTexture('hairpinLeft')), 0.16)
    };

    const addUnit = (parent, mat, w, h, d, px, py, pz, rotY = 0) => {
        const mesh = new THREE.Mesh(unitBox, mat);
        mesh.scale.set(w, h, d);
        mesh.position.set(px, py, pz);
        mesh.rotation.y = rotY;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);
        return mesh;
    };

    function placeSign(s, lat, kind, variant) {
        const idx = ((Math.round(s) % N) + N) % N;
        const x = track.x[idx] + track.rx[idx] * lat;
        const z = track.z[idx] + track.rz[idx] * lat;
        const yaw = Math.atan2(track.tx[idx], track.tz[idx]) + Math.PI;
        const baseY = groundHeight(x, z) - 0.12;
        const wrap = new THREE.Group();
        wrap.position.set(x, baseY, z);
        wrap.rotation.y = yaw;
        if (kind === 'chevron') {
            [-0.78, 0.78].forEach((px) => addUnit(wrap, gateWoodMat, 0.1, 1.95, 0.1, px, 0.97, 0));
            addUnit(wrap, gateDarkMat, 2.38, 0.92, 0.06, 0, 1.56, 0);
            const plate = new THREE.Mesh(unitPlane, chevronMats[variant]);
            plate.scale.set(2.32, 0.86, 1);
            plate.position.set(0, 1.56, 0.036);
            wrap.add(plate);
            addSnowBit(wrap, 2.4, 0.075, 0.14, 0, 2.06, 0.02);
        } else {
            addUnit(wrap, gateWoodMat, 0.11, 2.45, 0.11, 0, 1.22, 0);
            addUnit(wrap, gateDarkMat, 1.04, 1.04, 0.06, 0, 2.06, 0);
            const plate = new THREE.Mesh(unitPlane, warnMats[variant]);
            plate.scale.set(0.97, 0.97, 1);
            plate.position.set(0, 2.06, 0.036);
            wrap.add(plate);
            addSnowBit(wrap, 1.08, 0.075, 0.15, 0, 2.62, 0.02);
        }
        group.add(wrap);
    }

    /* [sample s, lateral, turn direction] — outside shoulder of every sharp corner */
    const chevronPlan = [
        [528, 1, 'left'], [541, 1, 'left'],
        [576, -1, 'right'], [588, -1, 'right'],
        [648, -1, 'right'],
        [696, 1, 'left'],
        [1028, 1, 'left'], [1040, 1, 'left'],
        [1094, 1, 'left'], [1106, 1, 'left'],
        [1284, -1, 'right'], [1298, -1, 'right'], [1312, -1, 'right']
    ];
    chevronPlan.forEach(([s, lat, turn]) => placeSign(s, lat * 6.35, 'chevron', turn));

    const warningPlan = [
        [258, 1, 'ice'],
        [440, 1, 'ice'],
        [755, 1, 'ice'],
        [1068, 1, 'hairpinLeft'],
        [1250, 1, 'hairpin'],
        [1530, 1, 'ice'],
        [1084, 1, 'ice']
    ];
    warningPlan.forEach(([s, lat, variant]) => placeSign(s, lat * 6.35, 'warn', variant));

    /* ---------------------------------------------------------------------
       Bunting along the opening straight
       --------------------------------------------------------------------- */
    {
        const triPositions = [];
        const triColors = [];
        const poleParts = [];
        const palette = [new THREE.Color(0x8fe9ff), new THREE.Color(0xffb347), new THREE.Color(0xf4f8fc), new THREE.Color(0xff6a3d)];
        const timber = new THREE.Color(0x5d4532);
        let colorCursor = 0;
        const addPennant = (a, b, pt) => {
            /* a,b: top corners; pt: tip. The pennant is emitted twice with
               opposite winding so a single-sided material sees it from both
               directions without needing a DoubleSide shader variant. */
            const col = palette[colorCursor % palette.length];
            colorCursor += 1;
            triPositions.push(a[0], a[1], a[2], b[0], b[1], b[2], pt[0], pt[1], pt[2]);
            triPositions.push(a[0], a[1], a[2], pt[0], pt[1], pt[2], b[0], b[1], b[2]);
            for (let k = 0; k < 6; k += 1) triColors.push(col.r, col.g, col.b);
        };
        for (let side = -1; side <= 1; side += 2) {
            let prevTop = null;
            let prevP = -20;
            /* Bunting starts 20 m past the grid so the orbiting menu camera
               (radius under 10 m) can never pass through a pennant. */
            for (let p = 20; p <= 122; p += 8) {
                const a = atP(p);
                const lat = side * 6.55;
                const x = a.x + a.rx * lat;
                const z = a.z + a.rz * lat;
                const gy = groundHeight(x, z);
                const topY = gy + 2.85;
                poleParts.push({ geo: new THREE.CylinderGeometry(0.05, 0.065, 3.3, 5, 1), matrix: compose(x, gy + 1.55, z), color: timber });
                if (prevTop) {
                    const sag = 0.42;
                    const count = 5;
                    const pointAt = (u) => {
                        const x0 = prevTop[0] + (x - prevTop[0]) * u;
                        const y0 = prevTop[1] + (topY - prevTop[1]) * u - sag * 4 * u * (1 - u);
                        const z0 = prevTop[2] + (z - prevTop[2]) * u;
                        return [x0, y0, z0];
                    };
                    const dirX = x - prevTop[0];
                    const dirZ = z - prevTop[2];
                    const dl = Math.hypot(dirX, dirZ) || 1;
                    const tx = dirX / dl;
                    const tz = dirZ / dl;
                    for (let k = 0; k < count; k += 1) {
                        const u = 0.08 + k * 0.185;
                        const left = pointAt(u);
                        const right = pointAt(u + 0.125);
                        const mid = pointAt(u + 0.0625);
                        const half = 0.19;
                        addPennant(
                            [left[0] - tx * half, left[1], left[2] - tz * half],
                            [right[0] + tx * half, right[1], right[2] + tz * half],
                            [mid[0], mid[1] - 0.46, mid[2]]
                        );
                    }
                }
                prevTop = [x, topY, z];
                prevP = p;
                void prevP;
            }
        }
        const triGeo = new THREE.BufferGeometry();
        triGeo.setAttribute('position', new THREE.Float32BufferAttribute(triPositions, 3));
        triGeo.setAttribute('color', new THREE.Float32BufferAttribute(triColors, 3));
        triGeo.computeVertexNormals();
        const triMat = trackRes(new THREE.MeshStandardMaterial({
            vertexColors: true, roughness: 0.75, metalness: 0.0
        }));
        const bunting = new THREE.Mesh(triGeo, triMat);
        bunting.castShadow = false;
        group.add(bunting);
        trackRes(triGeo);
        const polesGeo = mergeColored(poleParts);
        const poleMesh = new THREE.Mesh(polesGeo, pineMat);
        poleMesh.castShadow = true;
        group.add(poleMesh);
        trackRes(polesGeo);
    }

    /* ---------------------------------------------------------------------
       Alpine cabins and the little service village
       --------------------------------------------------------------------- */
    const windowTex = trackRes(createWindowTexture());
    const wallTex = trackRes(woodTex.clone());
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(2, 1);
    wallTex.needsUpdate = true;
    const wallMat = trackRes(new THREE.MeshStandardMaterial({ map: wallTex, color: 0xd2b294, roughness: 0.86 }));
    const darkWoodMat = trackRes(new THREE.MeshStandardMaterial({ color: 0x3a271a, roughness: 0.85 }));
    const stoneMat = trackRes(new THREE.MeshStandardMaterial({ color: 0x7b838d, roughness: 0.93 }));
    const roofMat = trackRes(new THREE.MeshStandardMaterial({ map: woodTex, color: 0x4b3626, roughness: 0.82 }));
    const snowRoofMat = trackRes(new THREE.MeshStandardMaterial({
        color: 0xf3f7fc, roughness: 0.88, normalMap: textures.snow.normal, normalScale: new THREE.Vector2(0.7, 0.7),
        roughnessMap: textures.snow.roughness, envMapIntensity: 0.4
    }));
    const windowMat = trackRes(new THREE.MeshStandardMaterial({
        map: windowTex, emissiveMap: windowTex, emissive: 0xffb45c, emissiveIntensity: 1.5, roughness: 0.35, metalness: 0.0
    }));
    const doorLampMat = trackRes(new THREE.MeshStandardMaterial({
        color: 0xffe2b0, emissive: 0xffb050, emissiveIntensity: 2.6, roughness: 0.3
    }));
    const gableGeo = trackRes((() => {
        const shape = new THREE.Shape();
        shape.moveTo(-0.5, 0);
        shape.lineTo(0.5, 0);
        shape.lineTo(0, 1);
        shape.closePath();
        const geo = new THREE.ShapeGeometry(shape);
        const normals = geo.getAttribute('normal');
        for (let i = 0; i < normals.count; i += 1) normals.setXYZ(i, 0, 0, 1);
        return geo;
    })());
    const windowGlows = [];

    function makeCabin(spot) {
        const { w, d, h, accent } = spot;
        const wrap = new THREE.Group();
        const trimMat = trackRes(new THREE.MeshStandardMaterial({ color: accent || 0xffb347, roughness: 0.5, metalness: 0.15 }));
        const plinth = 0.22;
        /* stone foundation reaches 3.4 m below the floor so slopes never show a gap */
        addUnit(wrap, stoneMat, w + 0.34, 3.6, d + 0.34, 0, plinth - 1.8, 0);
        addUnit(wrap, wallMat, w, h, d, 0, plinth + h / 2, 0);
        /* corner timbers */
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
            addUnit(wrap, darkWoodMat, 0.22, h + 0.06, 0.22, sx * (w / 2), plinth + h / 2, sz * (d / 2));
        });
        const wallTop = plinth + h;
        const rise = d * 0.36;
        const theta = Math.atan2(rise, d / 2);
        const slope = Math.hypot(d / 2, rise) + 0.62;
        const ridgeY = wallTop + rise;
        /* gables */
        [-1, 1].forEach((side) => {
            const gable = new THREE.Mesh(gableGeo, wallMat);
            gable.scale.set(w, rise, 1);
            gable.position.set(0, wallTop, side * (d / 2));
            if (side < 0) gable.rotation.y = Math.PI;
            gable.castShadow = true;
            wrap.add(gable);
        });
        /* roof slabs + snow blanket */
        [-1, 1].forEach((side) => {
            const rot = side * theta;
            const down = new THREE.Vector3(0, -Math.sin(theta), side * Math.cos(theta));
            const normal = new THREE.Vector3(0, Math.cos(theta), side * Math.sin(theta));
            const midZ = side * (d / 4) + down.z * 0.28;
            const midY = ridgeY - rise / 2 + down.y * 0.28;
            const slab = addUnit(wrap, roofMat, w + 0.9, 0.14, slope, 0, midY + 0.07, midZ);
            slab.rotation.x = rot;
            const snow = addUnit(wrap, snowRoofMat, w + 1.02, 0.22, slope + 0.04, 0, midY + 0.07 + normal.y * 0.19, midZ + normal.z * 0.19);
            snow.rotation.x = rot;
        });
        /* ridge snow cap */
        addUnit(wrap, snowRoofMat, w + 1.06, 0.2, 0.42, 0, ridgeY + 0.24, 0);
        /* chimney */
        const chimX = w * 0.26;
        addUnit(wrap, stoneMat, 0.55, 1.9, 0.55, chimX, ridgeY + 0.45, -d * 0.14);
        addUnit(wrap, snowRoofMat, 0.68, 0.15, 0.68, chimX, ridgeY + 1.45, -d * 0.14);
        /* door + frame + step */
        const doorX = -w * 0.2;
        addUnit(wrap, trimMat, 1.1, 1.96, 0.06, doorX, plinth + 0.98, d / 2 + 0.02);
        addUnit(wrap, darkWoodMat, 0.92, 1.82, 0.08, doorX, plinth + 0.91, d / 2 + 0.06);
        addUnit(wrap, stoneMat, 1.35, 0.2, 0.8, doorX, plinth + 0.02, d / 2 + 0.42);
        /* door lamp */
        addUnit(wrap, doorLampMat, 0.16, 0.2, 0.1, doorX, plinth + 2.2, d / 2 + 0.1).castShadow = false;
        if (!spot.hut) {
            const glowMat = new THREE.SpriteMaterial({
                map: glowTex, color: 0xffb45c, transparent: true, opacity: 0.42,
                blending: THREE.AdditiveBlending, depthWrite: false
            });
            trackRes(glowMat);
            const glow = new THREE.Sprite(glowMat);
            glow.scale.set(2.4, 2.4, 1);
            glow.position.set(doorX, plinth + 2.25, d / 2 + 0.3);
            wrap.add(glow);
            windowGlows.push({ mat: glowMat, base: 0.42, phase: rnd() * 6.28 });
        }
        /* windows */
        const addWindow = (px, py, pz, rotY, fx, fz) => {
            const frame = addUnit(wrap, darkWoodMat, 1.02, 0.9, 0.05, fx, py, fz, rotY);
            frame.castShadow = false;
            const pane = new THREE.Mesh(unitPlane, windowMat);
            pane.scale.set(0.9, 0.78, 1);
            pane.position.set(px, py, pz);
            pane.rotation.y = rotY;
            wrap.add(pane);
        };
        if (!spot.hut) {
            addWindow(w * 0.14, 1.72, d / 2 + 0.05, 0, w * 0.14, d / 2 + 0.03);
            if (w > 5.8) addWindow(w * 0.36, 1.72, d / 2 + 0.05, 0, w * 0.36, d / 2 + 0.03);
            addWindow(w / 2 + 0.05, 1.72, 0.2, Math.PI / 2, w / 2 + 0.03, 0.2);
            addWindow(-w / 2 - 0.05, 1.72, -0.2, -Math.PI / 2, -w / 2 - 0.03, -0.2);
        } else {
            addWindow(w * 0.16, 1.6, d / 2 + 0.05, 0, w * 0.16, d / 2 + 0.03);
        }
        /* eave icicle trim: a thin accent strip beneath the front gable */
        addUnit(wrap, trimMat, w * 0.96, 0.1, 0.08, 0, wallTop - 0.02, d / 2 + 0.06).castShadow = false;

        /* seat on the highest footprint sample, sink slightly */
        let maxY = -Infinity;
        const pts = [[0, 0], [w * 0.45, d * 0.45], [-w * 0.45, d * 0.45], [w * 0.45, -d * 0.45], [-w * 0.45, -d * 0.45]];
        const cos = Math.cos(spot.yaw);
        const sin = Math.sin(spot.yaw);
        pts.forEach(([lx, lz]) => {
            const wx = spot.x + lx * cos + lz * sin;
            const wz = spot.z - lx * sin + lz * cos;
            maxY = Math.max(maxY, groundHeight(wx, wz));
        });
        wrap.position.set(spot.x, maxY + 0.02, spot.z);
        wrap.rotation.y = spot.yaw;
        wrap.name = spot.hut ? 'startHut' : 'cabin';
        group.add(wrap);
        /* the per-cabin accent material can be released with the rest on dispose */
    }
    spots.forEach(makeCabin);

    /* Woodpile + signpost accent beside the start hut. */
    {
        const a = atP(-7);
        const lat = 8.2;
        const x = a.x + a.rx * lat;
        const z = a.z + a.rz * lat;
        const y = groundHeight(x, z);
        const pile = new THREE.Group();
        const logs = [];
        const logGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.3, 7, 1);
        const logColors = [new THREE.Color(0x6f5238), new THREE.Color(0x5d432d), new THREE.Color(0x7d5e42)];
        for (let row = 0; row < 3; row += 1) {
            for (let c = 0; c < 3 - row; c += 1) {
                logs.push({
                    geo: logGeo,
                    matrix: compose((c - (2 - row) / 2) * 0.34, 0.17 + row * 0.3, 0, 0, 0, Math.PI / 2),
                    color: logColors[(row + c) % 3]
                });
            }
        }
        const pileGeo = mergeColored(logs);
        const pileMesh = new THREE.Mesh(pileGeo, railWoodMat);
        pileMesh.position.set(x, y, z);
        pileMesh.rotation.y = Math.atan2(a.rx, a.rz) + Math.PI / 2;
        pileMesh.castShadow = true;
        group.add(pileMesh);
        trackRes(pileGeo);
        logGeo.dispose();
        void pile;
    }

    /* ---------------------------------------------------------------------
       Quality + runtime API
       --------------------------------------------------------------------- */
    function setSnow(amount) {
        const show = amount > 0.1;
        for (let i = 0; i < snowBits.length; i += 1) snowBits[i].visible = show;
    }

    function setQuality(tier) {
        const treeCap = tier === 0 ? Math.min(maxTrees, 420) : tier === 1 ? Math.min(maxTrees, 780) : maxTrees;
        trees.count = treeCap;
        const rockCap = tier === 0 ? Math.min(rockList.length, 70) : tier === 1 ? Math.min(rockList.length, 120) : rockList.length;
        rocks.count = rockCap;
        const railVisible = tier >= 1;
        capMesh.visible = railVisible; // keep top rails; snow caps hidden on low to save fill
    }

    function update(dt, time) {
        for (let i = 0; i < gates.length; i += 1) {
            const gate = gates[i];
            if (gate.state === 'next') {
                const k = 0.72 + 0.28 * Math.sin(time * 5.2);
                gate.lampMat.emissiveIntensity = gate.baseIntensity * k;
                gate.glowMat.opacity = gate.baseGlow * (0.68 + 0.32 * k);
            }
        }
        for (let i = 0; i < windowGlows.length; i += 1) {
            const w = windowGlows[i];
            w.mat.opacity = w.base * (0.86 + 0.14 * Math.sin(time * 3.1 + w.phase) * Math.sin(time * 1.3 + w.phase * 2));
        }
    }

    function dispose() {
        scene.remove(group);
        group.traverse((obj) => {
            if (obj.isInstancedMesh && typeof obj.dispose === 'function') obj.dispose();
        });
        disposables.forEach((resource) => {
            if (resource && typeof resource.dispose === 'function') resource.dispose();
        });
        disposables.length = 0;
    }

    setQuality(quality);
    setSnow(0.35);

    return {
        group,
        gates,
        setGateState,
        setSnow,
        setQuality,
        update,
        dispose,
        get treeCount() { return trees.count; }
    };
}
