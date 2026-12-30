/* ==========================================================================
   SNOW RALLY — pooled snow VFX
   Two CPU-simulated point pools, zero allocations per frame:
   - snowfall: camera-centred flakes that wrap around the view, density and
     wind driven by the current weather blend;
   - spray: a ring-buffer pool for tyre roost, drift clouds, brake puffs and
     snowbank impact bursts.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const FLAKE_VERTEX = `
    attribute float aSize;
    attribute float aAlpha;
    uniform float uPixelRatio;
    varying float vAlpha;
    void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = max(1.0, -mv.z);
        gl_PointSize = clamp(aSize * uPixelRatio * (310.0 / dist), 1.0, 42.0 * uPixelRatio);
        gl_Position = projectionMatrix * mv;
        vAlpha = aAlpha;
    }
`;

const FLAKE_FRAGMENT = `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float soft = smoothstep(0.5, 0.08, d);
        float a = soft * vAlpha * uOpacity;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
    }
`;

const SPRAY_VERTEX = `
    attribute float aSize;
    attribute float aAlpha;
    attribute vec3 aColor;
    uniform float uPixelRatio;
    varying float vAlpha;
    varying vec3 vColor;
    void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = max(0.8, -mv.z);
        gl_PointSize = clamp(aSize * uPixelRatio * (320.0 / dist), 1.0, 96.0 * uPixelRatio);
        gl_Position = projectionMatrix * mv;
        vAlpha = aAlpha;
        vColor = aColor;
    }
`;

const SPRAY_FRAGMENT = `
    uniform float uOpacity;
    varying float vAlpha;
    varying vec3 vColor;
    void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float soft = smoothstep(0.5, 0.05, d);
        float a = soft * vAlpha * uOpacity;
        if (a < 0.008) discard;
        gl_FragColor = vec4(vColor, a);
    }
`;

const FLAKE_COUNTS = [1300, 2600, 4200];
const SPRAY_COUNTS = [240, 420, 700];

export function createParticles(scene) {
    let tier = 2;
    let pixelRatio = 1;
    const group = new THREE.Group();
    group.name = 'snowVfx';

    /* ---------------------------------------------------------------------
       Snowfall pool
       --------------------------------------------------------------------- */
    const maxFlakes = FLAKE_COUNTS[2];
    const fPos = new Float32Array(maxFlakes * 3);
    const fSize = new Float32Array(maxFlakes);
    const fAlpha = new Float32Array(maxFlakes);
    const fSpeed = new Float32Array(maxFlakes);
    const fDrift = new Float32Array(maxFlakes);
    const fPhase = new Float32Array(maxFlakes);
    const fSizeBase = new Float32Array(maxFlakes);
    const BOX_XZ = 34;
    const BOX_TOP = 13;
    const BOX_BOTTOM = -11;

    let seed = 1337;
    const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < maxFlakes; i += 1) {
        fPos[i * 3] = (rnd() * 2 - 1) * BOX_XZ;
        fPos[i * 3 + 1] = BOX_BOTTOM + rnd() * (BOX_TOP - BOX_BOTTOM);
        fPos[i * 3 + 2] = (rnd() * 2 - 1) * BOX_XZ;
        const tierRoll = rnd();
        const size = tierRoll > 0.86 ? 0.24 + rnd() * 0.16 : 0.09 + rnd() * 0.13;
        fSizeBase[i] = size;
        fSize[i] = size;
        fSpeed[i] = 0.9 + rnd() * 1.9;
        fDrift[i] = 0.5 + rnd() * 1.3;
        fPhase[i] = rnd() * Math.PI * 2;
        fAlpha[i] = 0;
    }
    const flakeGeo = new THREE.BufferGeometry();
    const flakePosAttr = new THREE.BufferAttribute(fPos, 3);
    const flakeSizeAttr = new THREE.BufferAttribute(fSize, 1);
    const flakeAlphaAttr = new THREE.BufferAttribute(fAlpha, 1);
    flakePosAttr.setUsage(THREE.DynamicDrawUsage);
    flakeSizeAttr.setUsage(THREE.DynamicDrawUsage);
    flakeAlphaAttr.setUsage(THREE.DynamicDrawUsage);
    flakeGeo.setAttribute('position', flakePosAttr);
    flakeGeo.setAttribute('aSize', flakeSizeAttr);
    flakeGeo.setAttribute('aAlpha', flakeAlphaAttr);
    flakeGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
    const flakeMat = new THREE.ShaderMaterial({
        vertexShader: FLAKE_VERTEX,
        fragmentShader: FLAKE_FRAGMENT,
        uniforms: {
            uPixelRatio: { value: 1 },
            uOpacity: { value: 0.85 },
            uColor: { value: new THREE.Color(0xf2f8ff) }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending
    });
    const flakes = new THREE.Points(flakeGeo, flakeMat);
    flakes.frustumCulled = false;
    flakes.renderOrder = 6;
    group.add(flakes);

    /* ---------------------------------------------------------------------
       Spray pool (ring buffer)
       --------------------------------------------------------------------- */
    const maxSpray = SPRAY_COUNTS[2];
    const sPos = new Float32Array(maxSpray * 3);
    const sSize = new Float32Array(maxSpray);
    const sAlpha = new Float32Array(maxSpray);
    const sColor = new Float32Array(maxSpray * 3);
    const sVel = new Float32Array(maxSpray * 3);
    const sLife = new Float32Array(maxSpray);
    const sMaxLife = new Float32Array(maxSpray);
    const sSizeBase = new Float32Array(maxSpray);
    const sGrow = new Float32Array(maxSpray);
    const sFloor = new Float32Array(maxSpray);
    let sprayCursor = 0;
    let sprayAlive = 0;

    const sprayGeo = new THREE.BufferGeometry();
    const sprayPosAttr = new THREE.BufferAttribute(sPos, 3);
    const spraySizeAttr = new THREE.BufferAttribute(sSize, 1);
    const sprayAlphaAttr = new THREE.BufferAttribute(sAlpha, 1);
    const sprayColorAttr = new THREE.BufferAttribute(sColor, 3);
    sprayPosAttr.setUsage(THREE.DynamicDrawUsage);
    spraySizeAttr.setUsage(THREE.DynamicDrawUsage);
    sprayAlphaAttr.setUsage(THREE.DynamicDrawUsage);
    sprayColorAttr.setUsage(THREE.DynamicDrawUsage);
    sprayGeo.setAttribute('position', sprayPosAttr);
    sprayGeo.setAttribute('aSize', spraySizeAttr);
    sprayGeo.setAttribute('aAlpha', sprayAlphaAttr);
    sprayGeo.setAttribute('aColor', sprayColorAttr);
    sprayGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4000);
    const sprayMat = new THREE.ShaderMaterial({
        vertexShader: SPRAY_VERTEX,
        fragmentShader: SPRAY_FRAGMENT,
        uniforms: { uPixelRatio: { value: 1 }, uOpacity: { value: 0.82 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending
    });
    const spray = new THREE.Points(sprayGeo, sprayMat);
    spray.frustumCulled = false;
    spray.renderOrder = 5;
    group.add(spray);

    scene.add(group);

    /* Snowfall state. */
    let snowDensity = 0.4;
    let windX = 1.6;
    let windZ = 0.4;
    let time = 0;
    let focusX = 0;
    let focusY = 8;
    let focusZ = 0;
    let firstFocus = true;

    const scratchColor = new THREE.Color();

    function setQuality(nextTier) {
        tier = clamp(nextTier, 0, 2);
        sprayGeo.setDrawRange(0, SPRAY_COUNTS[tier]);
        /* Keep active spray particles alive across a reduction. */
        for (let i = SPRAY_COUNTS[tier]; i < maxSpray; i += 1) sLife[i] = 0;
        flakeGeo.setDrawRange(0, 0);
    }

    function setPixelRatio(value) {
        pixelRatio = Math.max(0.6, Math.min(2.5, value || 1));
        flakeMat.uniforms.uPixelRatio.value = pixelRatio;
        sprayMat.uniforms.uPixelRatio.value = pixelRatio;
    }

    /* Ring-buffer spawn. sColorValue is a 0..1 scalar: 0 = white snow, 1 = wet grey. */
    function spawn(x, y, z, vx, vy, vz, life, size, grow = 1.4, tint = 0, floorY = -9999) {
        const limit = SPRAY_COUNTS[tier];
        const i = sprayCursor % limit;
        sprayCursor = (sprayCursor + 1) % limit;
        sPos[i * 3] = x;
        sPos[i * 3 + 1] = y;
        sPos[i * 3 + 2] = z;
        sVel[i * 3] = vx;
        sVel[i * 3 + 1] = vy;
        sVel[i * 3 + 2] = vz;
        sLife[i] = life;
        sMaxLife[i] = life;
        sSizeBase[i] = size;
        sGrow[i] = grow;
        sFloor[i] = floorY;
        /* cool white to wet slate */
        const r = 0.93 - tint * 0.3;
        const g = 0.96 - tint * 0.26;
        const b = 1.0 - tint * 0.2;
        sColor[i * 3] = r;
        sColor[i * 3 + 1] = g;
        sColor[i * 3 + 2] = b;
    }

    function burst(x, y, z, count, strength, nx, nz, inheritVx, inheritVz, tint = 0, floorY = -9999) {
        const n = Math.max(1, Math.min(count, SPRAY_COUNTS[tier]));
        for (let k = 0; k < n; k += 1) {
            const a = rnd() * Math.PI * 2;
            const spread = 0.5 + rnd();
            const up = (1.2 + rnd() * 2.6) * (0.5 + strength);
            const outward = (1.4 + rnd() * 4.6) * (0.45 + strength);
            const vx = inheritVx * (0.35 + rnd() * 0.3) + Math.cos(a) * outward + nx * spread * 2.2;
            const vz = inheritVz * (0.35 + rnd() * 0.3) + Math.sin(a) * outward + nz * spread * 2.2;
            spawn(
                x + (rnd() - 0.5) * 0.9,
                y + rnd() * 0.45,
                z + (rnd() - 0.5) * 0.9,
                vx, up, vz,
                0.35 + rnd() * 0.55,
                0.22 + rnd() * 0.34 * (0.7 + strength * 0.8),
                1.7 + rnd() * 1.1,
                tint,
                floorY
            );
        }
    }

    function update(dt, camera, focus, weather) {
        time += dt;
        const step = Math.min(dt, 0.05);
        const targetDensity = weather.snow;
        snowDensity += (targetDensity - snowDensity) * (1 - Math.exp(-1.4 * step));
        const gust = Math.sin(time * 0.23) * 0.6 + Math.sin(time * 0.71 + 1.7) * 0.35;
        windX = weather.windX + gust * (0.5 + weather.snow * 2.4);
        windZ = weather.windZ + Math.cos(time * 0.31) * 0.45;

        focusX = focus.x;
        focusY = focus.y;
        focusZ = focus.z;
        if (firstFocus) {
            firstFocus = false;
            /* Move the pool around the first focus without a visible streak. */
            for (let i = 0; i < maxFlakes; i += 1) {
                fPos[i * 3] += focusX;
                fPos[i * 3 + 1] += focusY;
                fPos[i * 3 + 2] += focusZ;
            }
        }

        const qualityFactor = tier === 0 ? 0.55 : tier === 1 ? 0.8 : 1.0;
        const flakeCount = Math.floor(maxFlakes * qualityFactor);
        const baseAlpha = clamp(0.18 + snowDensity * 0.95, 0, 0.95);
        const active = Math.floor(flakeCount * clamp(snowDensity * 1.15 + 0.03, 0, 1));
        flakeGeo.setDrawRange(0, active);
        flakeMat.uniforms.uOpacity.value = 0.62 + snowDensity * 0.3;

        const fallSpeed = 1 + snowDensity * 1.3;
        const twoPi = Math.PI * 2;
        for (let i = 0; i < active; i += 1) {
            const ix = i * 3;
            const ph = fPhase[i];
            const swirlX = Math.sin(time * 1.3 + ph) * 0.5;
            const swirlZ = Math.cos(time * 1.07 + ph * 1.3) * 0.5;
            let x = fPos[ix] + (windX * fDrift[i] + swirlX) * dt;
            let y = fPos[ix + 1] - fSpeed[i] * fallSpeed * dt;
            let z = fPos[ix + 2] + (windZ * fDrift[i] + swirlZ) * dt;

            /* Wrap around the camera focus. */
            let relX = x - focusX;
            let relY = y - focusY;
            let relZ = z - focusZ;
            if (relX > BOX_XZ) relX -= BOX_XZ * 2; else if (relX < -BOX_XZ) relX += BOX_XZ * 2;
            if (relZ > BOX_XZ) relZ -= BOX_XZ * 2; else if (relZ < -BOX_XZ) relZ += BOX_XZ * 2;
            if (relY < BOX_BOTTOM) relY += (BOX_TOP - BOX_BOTTOM);
            else if (relY > BOX_TOP) relY -= (BOX_TOP - BOX_BOTTOM);
            x = focusX + relX;
            y = focusY + relY;
            z = focusZ + relZ;
            fPos[ix] = x;
            fPos[ix + 1] = y;
            fPos[ix + 2] = z;

            /* Nearer, larger flakes read slightly stronger. */
            const fade = Math.hypot(relX, relZ) > BOX_XZ * 0.86 ? 0.35 : 1;
            fAlpha[i] = baseAlpha * fade;
            fSize[i] = fSizeBase[i] * (0.9 + snowDensity * 0.35);
            /* Keep the wrap phase individual. */
            if (ph > twoPi) fPhase[i] = ph - twoPi;
        }
        if (active > 0) {
            flakePosAttr.needsUpdate = true;
            flakeAlphaAttr.needsUpdate = true;
            flakeSizeAttr.needsUpdate = true;
        }

        /* ---- Spray simulation ---- */
        const limit = SPRAY_COUNTS[tier];
        let alive = 0;
        for (let i = 0; i < limit; i += 1) {
            let life = sLife[i];
            if (life <= 0) {
                sAlpha[i] = 0;
                sSize[i] = 0;
                continue;
            }
            alive += 1;
            life -= step;
            sLife[i] = life;
            const ix = i * 3;
            if (life <= 0) {
                sAlpha[i] = 0;
                sSize[i] = 0;
                continue;
            }
            const drag = Math.exp(-1.75 * step);
            sVel[ix] *= drag;
            sVel[ix + 2] *= drag;
            sVel[ix + 1] -= 2.8 * step;
            sVel[ix + 1] *= Math.exp(-0.55 * step);
            sPos[ix] += sVel[ix] * step;
            sPos[ix + 1] += sVel[ix + 1] * step;
            sPos[ix + 2] += sVel[ix + 2] * step;
            if (sPos[ix + 1] < sFloor[i]) {
                sPos[ix + 1] = sFloor[i];
                sVel[ix + 1] *= -0.25;
                sVel[ix] *= 0.72;
                sVel[ix + 2] *= 0.72;
            }
            const t = life / sMaxLife[i];
            const age = 1 - t;
            sAlpha[i] = clamp(t * 2.1, 0, 1) * (0.55 + 0.35 * t);
            sSize[i] = sSizeBase[i] * (0.75 + age * sGrow[i]);
        }
        sprayAlive = alive;
        sprayPosAttr.needsUpdate = true;
        spraySizeAttr.needsUpdate = true;
        sprayAlphaAttr.needsUpdate = true;
        sprayColorAttr.needsUpdate = true;
    }

    function clearSpray() {
        sLife.fill(0);
        sAlpha.fill(0);
        sSize.fill(0);
        sprayCursor = 0;
        sprayAlive = 0;
    }

    function dispose() {
        scene.remove(group);
        flakeGeo.dispose();
        flakeMat.dispose();
        sprayGeo.dispose();
        sprayMat.dispose();
    }

    setQuality(tier);
    setPixelRatio(1);

    return {
        group,
        setQuality,
        setPixelRatio,
        spawn,
        burst,
        update,
        clearSpray,
        dispose,
        get aliveSpray() { return sprayAlive; },
        get density() { return snowDensity; }
    };
}
