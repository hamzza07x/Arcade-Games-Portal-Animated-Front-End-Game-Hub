/* ==========================================================================
   SNOW RALLY — procedural texture atelier
   Every surface is painted at runtime on a canvas: multi-scale snow, normal
   and roughness maps, five distinct road types, cracked lake ice, timber,
   rally banners, chevron boards and signs. No image files are downloaded.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

/* --------------------------------------------------------------------------
   Deterministic noise helpers
   -------------------------------------------------------------------------- */

export function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const noiseCache = new Map();

export function makeValueNoise(seed, period = 64) {
    const key = `${seed}:${period}`;
    if (noiseCache.has(key)) return noiseCache.get(key);
    const rnd = mulberry32(seed * 7919 + 13);
    const grid = new Float32Array(period * period);
    for (let i = 0; i < grid.length; i += 1) grid[i] = rnd();
    const fn = (x, y) => {
        const xi = Math.floor(x);
        const yi = Math.floor(y);
        const xf = x - xi;
        const yf = y - yi;
        const u = xf * xf * (3 - 2 * xf);
        const v = yf * yf * (3 - 2 * yf);
        const x0 = ((xi % period) + period) % period;
        const y0 = ((yi % period) + period) % period;
        const x1 = (x0 + 1) % period;
        const y1 = (y0 + 1) % period;
        const a = grid[x0 + y0 * period];
        const b = grid[x1 + y0 * period];
        const c = grid[x0 + y1 * period];
        const d = grid[x1 + y1 * period];
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    noiseCache.set(key, fn);
    return fn;
}

/* Tileable fractal noise. u,v in [0,1); period = lattice cells per tile.
   Octave grids are resolved once per configuration (instead of looking up a
   noise closure for every octave of every pixel), then sampled inline. */
const fbmLayerCache = new Map();

function fbmLayers(period, octaves, seed, gain) {
    const key = `${period}:${octaves}:${seed}:${gain}`;
    let layers = fbmLayerCache.get(key);
    if (layers) return layers;
    layers = [];
    let amp = 1;
    let norm = 0;
    let p = period;
    for (let o = 0; o < octaves; o += 1) {
        const rnd = mulberry32((seed + o * 31) * 7919 + 13);
        const grid = new Float32Array(p * p);
        for (let i = 0; i < grid.length; i += 1) grid[i] = rnd();
        layers.push({ grid, p, amp });
        norm += amp;
        amp *= gain;
        p *= 2;
    }
    for (let i = 0; i < layers.length; i += 1) layers[i].amp /= norm;
    fbmLayerCache.set(key, layers);
    return layers;
}

export function fbmTile(u, v, period, octaves, seed, gain = 0.5) {
    const layers = fbmLayers(period, octaves, seed, gain);
    let sum = 0;
    for (let o = 0; o < layers.length; o += 1) {
        const layer = layers[o];
        const p = layer.p;
        const grid = layer.grid;
        const x = u * p;
        const y = v * p;
        const xi = Math.floor(x);
        const yi = Math.floor(y);
        const xf = x - xi;
        const yf = y - yi;
        const sx = xf * xf * (3 - 2 * xf);
        const sy = yf * yf * (3 - 2 * yf);
        let x0 = xi % p;
        if (x0 < 0) x0 += p;
        let y0 = yi % p;
        if (y0 < 0) y0 += p;
        const x1 = x0 + 1 === p ? 0 : x0 + 1;
        const y1 = y0 + 1 === p ? 0 : y0 + 1;
        const ia = x0 + y0 * p;
        const ib = x1 + y0 * p;
        const ic = x0 + y1 * p;
        const id = x1 + y1 * p;
        const a = grid[ia];
        const b = grid[ib];
        const c = grid[ic];
        const d = grid[id];
        sum += (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) * layer.amp;
    }
    return sum;
}

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};

/* --------------------------------------------------------------------------
   Canvas helpers
   -------------------------------------------------------------------------- */

export function makeCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
}

export function canvasTexture(canvas, { srgb = true, repeat = true, anisotropy = 4 } = {}) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (repeat) {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
    }
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
    return texture;
}

/* Paint an ImageData pixel-by-pixel. fn(u, v, x, y) returns [r,g,b] 0..255. */
function paintPixels(size, fn) {
    const canvas = makeCanvas(size, size);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(size, size);
    const data = image.data;
    const out = [0, 0, 0];
    for (let y = 0; y < size; y += 1) {
        const v = 1 - (y + 0.5) / size;
        for (let x = 0; x < size; x += 1) {
            const u = (x + 0.5) / size;
            fn(u, v, out);
            const i = (x + y * size) * 4;
            data[i] = out[0];
            data[i + 1] = out[1];
            data[i + 2] = out[2];
            data[i + 3] = 255;
        }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
}

/* Build a tangent-space normal map from a tileable height function h(u,v) 0..1. */
function normalCanvasFromHeight(size, heightFn, strength) {
    const heights = new Float32Array(size * size);
    for (let y = 0; y < size; y += 1) {
        const v = 1 - (y + 0.5) / size;
        for (let x = 0; x < size; x += 1) {
            const u = (x + 0.5) / size;
            heights[x + y * size] = heightFn(u, v);
        }
    }
    const at = (x, y) => heights[((x + size) % size) + ((y + size) % size) * size];
    return paintPixels(size, (u, v, out) => {
        const x = Math.round(u * size - 0.5);
        const y = Math.round((1 - v) * size - 0.5);
        const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
        const dy = (at(x, y - 1) - at(x, y + 1)) * strength;
        const len = Math.hypot(dx, dy, 1);
        out[0] = Math.round((-dx / len) * 127.5 + 127.5);
        out[1] = Math.round((dy / len) * 127.5 + 127.5);
        out[2] = Math.round((1 / len) * 127.5 + 127.5);
    });
}

/* --------------------------------------------------------------------------
   Snow ground PBR set
   -------------------------------------------------------------------------- */

function snowHeight(u, v) {
    const broad = fbmTile(u, v, 4, 4, 11);
    const wind = fbmTile(u * 1.0 + 0.37, v * 1.0 + 0.11, 6, 3, 47, 0.55);
    const ripples = Math.abs(Math.sin((u * 9 + broad * 2.2) * Math.PI)) * 0.35;
    return broad * 0.6 + wind * 0.3 + ripples * 0.22;
}

export function createSnowSet(size) {
    const albedo = paintPixels(size, (u, v, out) => {
        const n = fbmTile(u, v, 5, 4, 101, 0.52);
        const m = fbmTile(u, v, 14, 3, 211, 0.5);
        const sparkle = m > 0.76 && n > 0.5 ? (m - 0.76) * 900 : 0;
        const tone = 0.86 + (n - 0.5) * 0.2 + (m - 0.5) * 0.1;
        const r = clamp(tone * 0.955 + sparkle * 0.03, 0, 1);
        const g = clamp(tone * 0.975 + sparkle * 0.03, 0, 1);
        const b = clamp(tone * 1.005 + sparkle * 0.02, 0, 1);
        out[0] = Math.round(r * 255);
        out[1] = Math.round(g * 255);
        out[2] = Math.round(b * 255);
    });
    const normal = normalCanvasFromHeight(size, snowHeight, 5.2);
    const roughness = paintPixels(size, (u, v, out) => {
        const n = fbmTile(u, v, 6, 4, 307, 0.55);
        const crust = smoothstep(0.56, 0.7, n);
        const r = lerp(0.93, 0.42, crust) + fbmTile(u, v, 22, 2, 401) * 0.08;
        const c = Math.round(clamp(r, 0, 1) * 255);
        out[0] = c; out[1] = c; out[2] = c;
    });
    return {
        albedo: canvasTexture(albedo, { anisotropy: 8 }),
        normal: canvasTexture(normal, { srgb: false, anisotropy: 8 }),
        roughness: canvasTexture(roughness, { srgb: false, anisotropy: 4 })
    };
}

/* Smaller tile for snowbanks and pine snow caps. */
export function createBankSet(size) {
    const albedo = paintPixels(size, (u, v, out) => {
        const n = fbmTile(u, v, 4, 4, 511, 0.55);
        const ridge = fbmTile(u, v * 0.5, 3, 2, 577);
        const tone = 0.88 + (n - 0.5) * 0.22 + (ridge - 0.5) * 0.08;
        out[0] = Math.round(clamp(tone * 0.945, 0, 1) * 255);
        out[1] = Math.round(clamp(tone * 0.97, 0, 1) * 255);
        out[2] = Math.round(clamp(tone * 1.01, 0, 1) * 255);
    });
    const normal = normalCanvasFromHeight(size, (u, v) => fbmTile(u, v, 4, 4, 611) + Math.abs(Math.sin(v * Math.PI * 4)) * 0.12, 6.5);
    return {
        albedo: canvasTexture(albedo, { anisotropy: 4 }),
        normal: canvasTexture(normal, { srgb: false, anisotropy: 4 })
    };
}

/* --------------------------------------------------------------------------
   Lake ice PBR set — clear blue-black ice with pale cracks and frost fields
   -------------------------------------------------------------------------- */

export function createIceSet(size) {
    /* Jittered Worley cell corners are precomputed on a 64x64 torus so the
       per-pixel crack field is a simple 3x3 neighbour scan. */
    const jitterX = new Float32Array(64 * 64);
    const jitterY = new Float32Array(64 * 64);
    {
        const rndA = mulberry32((701) * 7919 + 13);
        const rndB = mulberry32((733) * 7919 + 13);
        for (let i = 0; i < 64 * 64; i += 1) {
            jitterX[i] = 0.15 + rndA() * 0.7;
            jitterY[i] = 0.15 + rndB() * 0.7;
        }
    }
    const crackField = (u, v) => {
        /* Worley-ish crack network: distance to nearest cell border. */
        const s = 5;
        const x = u * s;
        const y = v * s;
        const xi = Math.floor(x);
        const yi = Math.floor(y);
        let d1 = 9;
        let d2 = 9;
        for (let oy = -1; oy <= 1; oy += 1) {
            const cy = yi + oy;
            const gy = cy & 63;
            for (let ox = -1; ox <= 1; ox += 1) {
                const cx = xi + ox;
                const cell = (cx & 63) + gy * 64;
                const px = cx + jitterX[cell];
                const py = cy + jitterY[cell];
                const dx = px - x;
                const dy = py - y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
            }
        }
        return d2 - d1;
    };
    const albedo = paintPixels(size, (u, v, out) => {
        const n = fbmTile(u, v, 4, 4, 811, 0.55);
        const frost = smoothstep(0.52, 0.72, fbmTile(u, v, 5, 4, 853, 0.55));
        const crack = 1 - smoothstep(0.0, 0.035 + n * 0.03, crackField(u, v));
        const streak = fbmTile(u * 0.5, v * 2.0, 4, 3, 907);
        let r = lerp(0.22 + streak * 0.12, 0.9, frost);
        let g = lerp(0.38 + streak * 0.14, 0.94, frost);
        let b = lerp(0.5 + streak * 0.16, 0.99, frost);
        r = lerp(r, 0.92, crack * 0.85);
        g = lerp(g, 0.97, crack * 0.85);
        b = lerp(b, 1.0, crack * 0.85);
        out[0] = Math.round(clamp(r, 0, 1) * 255);
        out[1] = Math.round(clamp(g, 0, 1) * 255);
        out[2] = Math.round(clamp(b, 0, 1) * 255);
    });
    const normal = normalCanvasFromHeight(size, (u, v) => {
        const crack = 1 - smoothstep(0.0, 0.05, crackField(u, v));
        const drift = fbmTile(u, v, 4, 4, 953, 0.55);
        return drift * 0.55 - crack * 0.2;
    }, 3.6);
    const roughness = paintPixels(size, (u, v, out) => {
        const frost = smoothstep(0.48, 0.7, fbmTile(u, v, 5, 4, 853, 0.55));
        const crack = 1 - smoothstep(0.0, 0.05, crackField(u, v));
        const r = clamp(lerp(0.07, 0.72, frost) + crack * 0.25 + (fbmTile(u, v, 18, 2, 991) - 0.5) * 0.06, 0, 1);
        const c = Math.round(r * 255);
        out[0] = c; out[1] = c; out[2] = c;
    });
    return {
        albedo: canvasTexture(albedo, { anisotropy: 8 }),
        normal: canvasTexture(normal, { srgb: false, anisotropy: 8 }),
        roughness: canvasTexture(roughness, { srgb: false, anisotropy: 8 })
    };
}

/* --------------------------------------------------------------------------
   Road surface tiles — U runs across the road, V along the direction of travel
   -------------------------------------------------------------------------- */

const ROAD_WIDTH = 192;
const ROAD_HEIGHT = 384;

function paintRoad(draw) {
    const canvas = makeCanvas(ROAD_WIDTH, ROAD_HEIGHT);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    draw(ctx, ROAD_WIDTH, ROAD_HEIGHT);
    return canvas;
}

function fillNoise(ctx, w, h, seed, colorA, colorB, alpha, scaleX = 14, scaleY = 28, octaves = 4) {
    const image = ctx.getImageData(0, 0, w, h);
    const data = image.data;
    const a = colorA;
    const b = colorB;
    for (let y = 0; y < h; y += 1) {
        const v = (y + 0.5) / h;
        for (let x = 0; x < w; x += 1) {
            const u = (x + 0.5) / w;
            const n = fbmTile(u, v, scaleX, octaves, seed, 0.55);
            const nn = clamp((n - 0.5) * 2.2 + 0.5, 0, 1);
            const i = (x + y * w) * 4;
            data[i] = lerp(data[i], lerp(a[0], b[0], nn), alpha);
            data[i + 1] = lerp(data[i + 1], lerp(a[1], b[1], nn), alpha);
            data[i + 2] = lerp(data[i + 2], lerp(a[2], b[2], nn), alpha);
        }
    }
    ctx.putImageData(image, 0, 0);
}

/* Soft twin wheel-rut darkening + snowy shoulders shared by several roads. */
function drawRuts(ctx, w, h, strength, color = [118, 142, 172], width = 0.085) {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    const stops = [
        [0.0, 0], [0.16, 0], [0.31 - width, 0], [0.31, strength], [0.31 + width, 0],
        [0.45, 0], [0.55, 0],
        [0.69 - width, 0], [0.69, strength], [0.69 + width, 0], [0.84, 0], [1.0, 0]
    ];
    stops.forEach(([pos, a], index) => {
        const fade = 0.85 + 0.15 * Math.sin(index * 2.3);
        g.addColorStop(pos, `rgba(${color[0]},${color[1]},${color[2]},${(a * fade).toFixed(3)})`);
    });
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
}

function drawShoulders(ctx, w, h, seed, amount, snow = [236, 243, 252]) {
    /* Ragged snow ploughed to both edges of the road. */
    const rnd = mulberry32(seed);
    ctx.save();
    for (let side = 0; side < 2; side += 1) {
        const edge = side === 0 ? 0 : w;
        const dir = side === 0 ? 1 : -1;
        for (let k = 0; k < 90; k += 1) {
            const y = rnd() * h;
            const reach = (0.02 + rnd() * 0.1) * amount * w;
            const r = (0.02 + rnd() * 0.05) * w;
            const grad = ctx.createRadialGradient(edge, y, 0, edge, y, Math.max(r, reach));
            grad.addColorStop(0, `rgba(${snow[0]},${snow[1]},${snow[2]},0.9)`);
            grad.addColorStop(0.55, `rgba(${snow[0]},${snow[1]},${snow[2]},0.55)`);
            grad.addColorStop(1, `rgba(${snow[0]},${snow[1]},${snow[2]},0)`);
            ctx.fillStyle = grad;
            ctx.save();
            ctx.translate(edge, y);
            ctx.scale((reach / Math.max(r, reach)) * 1.35, 1.1);
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(r, reach), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        void dir;
    }
    ctx.restore();
}

export function createRoadTexture(type) {
    const w = ROAD_WIDTH;
    const h = ROAD_HEIGHT;
    let canvas;
    if (type === 'asphalt') {
        canvas = paintRoad((ctx) => {
            ctx.fillStyle = '#2a313b';
            ctx.fillRect(0, 0, w, h);
            fillNoise(ctx, w, h, 1201, [29, 35, 44], [62, 70, 82], 0.85, 24, 40, 4);
            fillNoise(ctx, w, h, 1223, [40, 46, 56], [20, 24, 30], 0.5, 6, 6, 2);
            /* aggregate speckle */
            const rnd = mulberry32(1249);
            for (let i = 0; i < 5200; i += 1) {
                const light = rnd() > 0.5;
                ctx.fillStyle = light ? 'rgba(150,164,182,0.16)' : 'rgba(8,10,14,0.22)';
                const s = 1 + rnd() * 1.6;
                ctx.fillRect(rnd() * w, rnd() * h, s, s);
            }
            /* worn wheel paths slightly darker / polished */
            drawRuts(ctx, w, h, 0.14, [14, 17, 22], 0.075);
            drawShoulders(ctx, w, h, 1311, 0.85, [232, 240, 250]);
            /* pale centre line, mostly snow covered */
            ctx.fillStyle = 'rgba(228,236,246,0.4)';
            for (let y = 0; y < h; y += 64) ctx.fillRect(w / 2 - 2, y + 8, 4, 30);
        });
    } else if (type === 'compacted') {
        canvas = paintRoad((ctx) => {
            ctx.fillStyle = '#c7d4e2';
            ctx.fillRect(0, 0, w, h);
            fillNoise(ctx, w, h, 1409, [168, 183, 201], [232, 240, 249], 0.9, 12, 26, 4);
            fillNoise(ctx, w, h, 1427, [196, 208, 222], [244, 249, 255], 0.45, 4, 8, 2);
            drawRuts(ctx, w, h, 0.36, [126, 146, 172], 0.085);
            /* faint exposed grit in the ruts */
            const rnd = mulberry32(1433);
            for (let i = 0; i < 520; i += 1) {
                const lane = rnd() > 0.5 ? 0.31 : 0.69;
                ctx.fillStyle = 'rgba(98,110,128,0.35)';
                ctx.fillRect((lane + (rnd() - 0.5) * 0.12) * w, rnd() * h, 2 + rnd() * 3, 1.5);
            }
            drawShoulders(ctx, w, h, 1451, 0.3);
        });
    } else if (type === 'fresh') {
        canvas = paintRoad((ctx) => {
            ctx.fillStyle = '#e6eef7';
            ctx.fillRect(0, 0, w, h);
            fillNoise(ctx, w, h, 1601, [205, 218, 234], [247, 251, 255], 0.85, 8, 18, 4);
            fillNoise(ctx, w, h, 1607, [226, 236, 248], [255, 255, 255], 0.5, 30, 52, 3);
            /* soft, half-buried ruts */
            drawRuts(ctx, w, h, 0.22, [152, 170, 194], 0.1);
            /* powder clumps scattered across the lane */
            const rnd = mulberry32(1613);
            for (let i = 0; i < 160; i += 1) {
                const x = rnd() * w;
                const y = rnd() * h;
                const r = 4 + rnd() * 14;
                const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
                grad.addColorStop(0, 'rgba(255,255,255,0.55)');
                grad.addColorStop(0.6, 'rgba(196,212,232,0.28)');
                grad.addColorStop(1, 'rgba(196,212,232,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    } else if (type === 'ice') {
        canvas = paintRoad((ctx) => {
            ctx.fillStyle = '#7fa3bd';
            ctx.fillRect(0, 0, w, h);
            fillNoise(ctx, w, h, 1801, [50, 82, 110], [158, 190, 214], 0.85, 6, 12, 4);
            /* wind-blown snow streaks along the direction of travel */
            const rnd = mulberry32(1831);
            for (let i = 0; i < 90; i += 1) {
                const x = rnd() * w;
                const y = rnd() * h;
                const len = 30 + rnd() * 120;
                const grad = ctx.createLinearGradient(0, y, 0, y + len);
                grad.addColorStop(0, 'rgba(236,245,255,0)');
                grad.addColorStop(0.5, `rgba(236,245,255,${0.1 + rnd() * 0.22})`);
                grad.addColorStop(1, 'rgba(236,245,255,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(x, y, 2 + rnd() * 12, len);
            }
            /* hairline cracks */
            ctx.strokeStyle = 'rgba(232,245,255,0.5)';
            ctx.lineWidth = 1.2;
            for (let i = 0; i < 16; i += 1) {
                let x = rnd() * w;
                let y = rnd() * h;
                ctx.beginPath();
                ctx.moveTo(x, y);
                for (let k = 0; k < 7; k += 1) {
                    x += (rnd() - 0.5) * 46;
                    y += 14 + rnd() * 36;
                    ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            drawRuts(ctx, w, h, 0.2, [208, 226, 242], 0.09);
            drawShoulders(ctx, w, h, 1867, 0.55);
        });
    } else {
        /* slush */
        canvas = paintRoad((ctx) => {
            ctx.fillStyle = '#a9b2bd';
            ctx.fillRect(0, 0, w, h);
            fillNoise(ctx, w, h, 2003, [104, 112, 122], [206, 214, 224], 0.9, 10, 20, 4);
            fillNoise(ctx, w, h, 2011, [138, 140, 140], [222, 230, 240], 0.55, 5, 9, 3);
            /* wet tyre channels */
            drawRuts(ctx, w, h, 0.5, [62, 68, 78], 0.09);
            const rnd = mulberry32(2017);
            for (let i = 0; i < 140; i += 1) {
                const x = rnd() * w;
                const y = rnd() * h;
                const r = 5 + rnd() * 16;
                const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
                const slushy = rnd() > 0.45;
                grad.addColorStop(0, slushy ? 'rgba(232,240,248,0.55)' : 'rgba(52,58,68,0.45)');
                grad.addColorStop(1, 'rgba(180,190,200,0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.ellipse(x, y, r * 0.7, r * 1.5, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            drawShoulders(ctx, w, h, 2029, 0.7);
        });
    }
    const texture = canvasTexture(canvas, { anisotropy: 8 });
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

/* --------------------------------------------------------------------------
   Timber, corrugated roof, banner, chevron and sign artwork
   -------------------------------------------------------------------------- */

export function createWoodTexture() {
    const w = 128;
    const h = 128;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(w, h);
    const rnd = mulberry32(2503);
    const planks = 4;
    const tone = [];
    for (let i = 0; i < planks; i += 1) tone.push(0.82 + rnd() * 0.3);
    for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
            const u = x / w;
            const v = y / h;
            const plank = Math.min(planks - 1, Math.floor(u * planks));
            const localU = u * planks - plank;
            const grain = fbmTile(u * 0.25 + plank * 0.37, v * 0.12, 8, 3, 2521, 0.55);
            const edge = smoothstep(0.0, 0.07, localU) * smoothstep(0.0, 0.07, 1 - localU);
            const shade = tone[plank] * (0.62 + grain * 0.5) * (0.55 + edge * 0.45);
            const i = (x + y * w) * 4;
            image.data[i] = clamp(shade * 150, 0, 255);
            image.data[i + 1] = clamp(shade * 104, 0, 255);
            image.data[i + 2] = clamp(shade * 66, 0, 255);
            image.data[i + 3] = 255;
        }
    }
    ctx.putImageData(image, 0, 0);
    /* plank end joints */
    ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
    for (let p = 1; p < planks; p += 1) ctx.fillRect(Math.round((p / planks) * w) - 1, 0, 2, h);
    return canvasTexture(canvas, { anisotropy: 4 });
}

export function createGateBannerTexture(title, subtitle, accent, dark = '#0c2233') {
    const canvas = makeCanvas(512, 96);
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, dark);
    grad.addColorStop(0.5, '#123a55');
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 96);
    /* hazard chevrons at both ends */
    const chevron = (x0, dir) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, 0, 96, 96);
        ctx.clip();
        ctx.fillStyle = accent;
        for (let i = -2; i < 6; i += 1) {
            ctx.beginPath();
            ctx.moveTo(x0 + i * 30 * dir, 0);
            ctx.lineTo(x0 + i * 30 * dir + 15 * dir, 0);
            ctx.lineTo(x0 + i * 30 * dir + 15 * dir + 60, 96);
            ctx.lineTo(x0 + i * 30 * dir + 60, 96);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    };
    chevron(0, 1);
    chevron(416, -1);
    ctx.fillStyle = '#f4f9fd';
    ctx.font = '900 50px "Arial Black", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 256, 38);
    ctx.fillStyle = accent;
    ctx.font = '700 19px "Segoe UI", Arial, sans-serif';
    ctx.fillText(subtitle, 256, 76);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 92);
    const texture = canvasTexture(canvas, { repeat: false, anisotropy: 8 });
    return texture;
}

export function createChevronTexture(direction = 1, accent = '#ffb347', bg = '#101c29') {
    const canvas = makeCanvas(256, 96);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = accent;
    for (let i = 0; i < 3; i += 1) {
        const cx = 64 + i * 78;
        ctx.beginPath();
        if (direction > 0) {
            ctx.moveTo(cx - 22, 14); ctx.lineTo(cx + 4, 14); ctx.lineTo(cx + 34, 48); ctx.lineTo(cx + 4, 82); ctx.lineTo(cx - 22, 82); ctx.lineTo(cx + 8, 48);
        } else {
            ctx.moveTo(cx + 22, 14); ctx.lineTo(cx - 4, 14); ctx.lineTo(cx - 34, 48); ctx.lineTo(cx - 4, 82); ctx.lineTo(cx + 22, 82); ctx.lineTo(cx - 8, 48);
        }
        ctx.closePath();
        ctx.fill();
    }
    ctx.strokeStyle = '#f4f9fd';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 90);
    return canvasTexture(canvas, { repeat: false, anisotropy: 8 });
}

export function createWarningTexture(kind) {
    const canvas = makeCanvas(128, 128);
    const ctx = canvas.getContext('2d');
    if (kind === 'ice') {
        ctx.fillStyle = '#1668a8';
        ctx.fillRect(0, 0, 128, 128);
        ctx.strokeStyle = '#eef7ff';
        ctx.lineWidth = 7;
        ctx.strokeRect(5, 5, 118, 118);
        ctx.strokeStyle = '#bfe9ff';
        ctx.lineWidth = 5;
        for (let i = 0; i < 3; i += 1) {
            ctx.save();
            ctx.translate(64, 52);
            ctx.rotate((i * Math.PI) / 3);
            ctx.beginPath();
            ctx.moveTo(0, -30); ctx.lineTo(0, 30);
            ctx.moveTo(-9, -21); ctx.lineTo(0, -30); ctx.lineTo(9, -21);
            ctx.moveTo(-9, 21); ctx.lineTo(0, 30); ctx.lineTo(9, 21);
            ctx.stroke();
            ctx.restore();
        }
        ctx.fillStyle = '#eef7ff';
        ctx.font = '900 34px "Arial Black", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ICE', 64, 112);
    } else {
        /* hairpin: red triangle with black arrow (mirrored for left-hand bends) */
        if (kind === 'hairpinLeft') {
            ctx.translate(128, 0);
            ctx.scale(-1, 1);
        }
        ctx.fillStyle = '#f6f3ec';
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = '#d33a2c';
        ctx.beginPath();
        ctx.moveTo(64, 10); ctx.lineTo(120, 108); ctx.lineTo(8, 108); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#7d1810';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#16191f';
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(48, 96); ctx.lineTo(48, 66);
        ctx.quadraticCurveTo(48, 48, 66, 48);
        ctx.quadraticCurveTo(84, 48, 84, 66);
        ctx.stroke();
        ctx.fillStyle = '#16191f';
        ctx.beginPath();
        ctx.moveTo(84, 46); ctx.lineTo(97, 68); ctx.lineTo(71, 68); ctx.closePath();
        ctx.fill();
    }
    return canvasTexture(canvas, { repeat: false, anisotropy: 4 });
}

/* Soft radial glow sprite used for lamp halos. */
export function createGlowTexture() {
    const canvas = makeCanvas(128, 128);
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
}

/* Lit cabin window with mullions and a warm interior gradient. */
export function createWindowTexture() {
    const canvas = makeCanvas(128, 128);
    const ctx = canvas.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#ffe2a2');
    g.addColorStop(0.55, '#ffbe62');
    g.addColorStop(1, '#e88a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = 'rgba(94, 46, 18, 0.55)';
    ctx.fillRect(0, 0, 128, 12);
    ctx.fillRect(0, 116, 128, 12);
    ctx.fillRect(0, 0, 10, 128);
    ctx.fillRect(118, 0, 10, 128);
    ctx.fillStyle = '#3a2414';
    ctx.fillRect(60, 0, 8, 128);
    ctx.fillRect(0, 58, 128, 8);
    /* curtains */
    ctx.fillStyle = 'rgba(160, 60, 40, 0.5)';
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(44, 10); ctx.lineTo(24, 60); ctx.lineTo(10, 60); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(118, 10); ctx.lineTo(84, 10); ctx.lineTo(104, 60); ctx.lineTo(118, 60); ctx.closePath(); ctx.fill();
    return canvasTexture(canvas, { repeat: false, anisotropy: 4 });
}
