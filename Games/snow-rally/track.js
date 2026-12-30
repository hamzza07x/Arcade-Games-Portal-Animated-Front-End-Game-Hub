/* ==========================================================================
   SNOW RALLY — designed mountain circuit
   A single hand-authored loop: village start, eastern climb, forest esses,
   frozen-lake crossing, twin hairpins, western ridge, descent back to the
   village. Pure maths, no Three.js or DOM, so physics and world share one
   source of truth.
   ========================================================================== */

export const TRACK_WORLD_HALF = 430;
export const ROAD_HALF = 4.4;
export const BANK_LIMIT = ROAD_HALF + 0.3;

export const SURFACE = {
    ASPHALT: 0,
    COMPACTED: 1,
    FRESH: 2,
    ICE: 3,
    SLUSH: 4,
    OFFROAD: 5
};

export const SURFACE_NAMES = ['Asphalt', 'Compacted snow', 'Fresh snow', 'Ice', 'Slush', 'Deep snow'];

const WAYPOINTS = [
    [0.0, 216.6], [62.7, 216.6], [125.4, 210.9], [188.1, 193.8],
    [239.4, 161.9], [273.6, 111.7], [290.7, 51.3], [285.0, -11.4],
    [256.5, -66.1], [207.5, -86.6], [157.3, -70.7], [116.3, -104.9], [104.9, -157.3],
    [66.1, -202.9], [11.4, -217.7], [-51.3, -222.3], [-108.3, -223.4], [-150.5, -228.0],
    [-188.1, -236.0], [-218.9, -231.4], [-234.8, -205.2], [-234.8, -180.1], [-214.3, -165.3],
    [-182.4, -161.9], [-142.5, -164.2], [-111.7, -166.4], [-91.2, -166.4], [-76.7, -160.4],
    [-70.7, -145.9], [-76.7, -131.4], [-91.2, -125.4], [-111.7, -125.4], [-148.2, -120.8],
    [-193.8, -104.9], [-241.7, -77.5], [-271.3, -39.9], [-285.0, 9.1], [-285.0, 62.7],
    [-273.6, 111.7], [-245.1, 159.6], [-202.9, 193.8], [-150.5, 212.0], [-91.2, 218.9], [-39.9, 217.7]
];

export const LAKE = {
    cx: -45,
    cz: -224,
    rx: 140,
    rz: 52,
    y: 39.0
};

/* Checkpoint gates, as fractions of the lap. Gate 4 sits on the frozen lake. */
export const GATE_FRACTIONS = [0.125, 0.25, 0.375, 0.455, 0.52, 0.63, 0.745, 0.875];
export const GATE_HALF_WIDTH = 3.1;

const CATMULL_STEPS = 48;
const GRID_MIN = -330;
const GRID_SIZE = 660;
const GRID_CELL = 15;
const GRID_DIM = Math.ceil(GRID_SIZE / GRID_CELL);

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};

function catmullRomClosed(points, samplesPerSegment) {
    const out = [];
    const n = points.length;
    for (let i = 0; i < n; i += 1) {
        const p0 = points[(i - 1 + n) % n];
        const p1 = points[i];
        const p2 = points[(i + 1) % n];
        const p3 = points[(i + 2) % n];
        const t0 = 0;
        const t1 = t0 + Math.pow(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 0.5);
        const t2 = t1 + Math.pow(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), 0.5);
        const t3 = t2 + Math.pow(Math.hypot(p3[0] - p2[0], p3[1] - p2[1]), 0.5);
        for (let s = 0; s < samplesPerSegment; s += 1) {
            const t = t1 + ((t2 - t1) * s) / samplesPerSegment;
            const a1x = ((t1 - t) / (t1 - t0)) * p0[0] + ((t - t0) / (t1 - t0)) * p1[0];
            const a1y = ((t1 - t) / (t1 - t0)) * p0[1] + ((t - t0) / (t1 - t0)) * p1[1];
            const a2x = ((t2 - t) / (t2 - t1)) * p1[0] + ((t - t1) / (t2 - t1)) * p2[0];
            const a2y = ((t2 - t) / (t2 - t1)) * p1[1] + ((t - t1) / (t2 - t1)) * p2[1];
            const a3x = ((t3 - t) / (t3 - t2)) * p2[0] + ((t - t2) / (t3 - t2)) * p3[0];
            const a3y = ((t3 - t) / (t3 - t2)) * p2[1] + ((t - t2) / (t3 - t2)) * p3[1];
            const b1x = ((t2 - t) / (t2 - t0)) * a1x + ((t - t0) / (t2 - t0)) * a2x;
            const b1y = ((t2 - t) / (t2 - t0)) * a1y + ((t - t0) / (t2 - t0)) * a2y;
            const b2x = ((t3 - t) / (t3 - t1)) * a2x + ((t - t1) / (t3 - t1)) * a3x;
            const b2y = ((t3 - t) / (t3 - t1)) * a2y + ((t - t1) / (t3 - t1)) * a3y;
            const cx = ((t2 - t) / (t2 - t1)) * b1x + ((t - t1) / (t2 - t1)) * b2x;
            const cy = ((t2 - t) / (t2 - t1)) * b1y + ((t - t1) / (t2 - t1)) * b2y;
            out.push([cx, cy]);
        }
    }
    return out;
}

function resampleClosed(curve) {
    const raw = curve.length;
    const seg = new Float64Array(raw);
    let total = 0;
    for (let i = 0; i < raw; i += 1) {
        const next = curve[(i + 1) % raw];
        const cur = curve[i];
        const d = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
        seg[i] = d;
        total += d;
    }
    const count = Math.round(total);
    const step = total / count;
    const x = new Float32Array(count);
    const z = new Float32Array(count);
    let cursor = 0;
    let acc = 0;
    for (let i = 0; i < count; i += 1) {
        const target = i * step;
        while (cursor < raw - 1 && acc + seg[cursor] < target) {
            acc += seg[cursor];
            cursor += 1;
        }
        const t = seg[cursor] > 0 ? clamp((target - acc) / seg[cursor], 0, 1) : 0;
        const a = curve[cursor];
        const b = curve[(cursor + 1) % raw];
        x[i] = a[0] + (b[0] - a[0]) * t;
        z[i] = a[1] + (b[1] - a[1]) * t;
    }
    return { x, z, count, length: total, step };
}

function ellipseValue(x, z) {
    const dx = (x - LAKE.cx) / LAKE.rx;
    const dz = (z - LAKE.cz) / LAKE.rz;
    return dx * dx + dz * dz;
}

export function lakeEllipse(x, z) {
    return ellipseValue(x, z);
}

/* Piecewise elevation keys, metres above sea level. Lake keys are injected
   from the real water crossing so the ice road stays perfectly flat. */
function buildElevation(frac, lakeStart, lakeEnd) {
    const keys = [
        [0.0, 0.0],
        [0.06, 1.8],
        [0.10, 4.8],
        [0.16, 10.8],
        [0.24, 20.4],
        [0.31, 29.6],
        [lakeStart, LAKE.y],
        [lakeEnd, LAKE.y],
        [Math.min(0.62, lakeEnd + 0.06), 44.6],
        [0.64, 49.4],
        [0.665, 50.4],
        [0.72, 47.2],
        [0.80, 39.0],
        [0.88, 28.0],
        [0.92, 19.6],
        [0.96, 10.2],
        [1.0, 0.0]
    ];
    const out = new Float32Array(frac.length);
    let k = 0;
    for (let i = 0; i < frac.length; i += 1) {
        const f = frac[i];
        while (k < keys.length - 2 && f > keys[k + 1][0]) k += 1;
        const a = keys[k];
        const b = keys[k + 1];
        const t = clamp((f - a[0]) / (b[0] - a[0]), 0, 1);
        out[i] = a[1] + (b[1] - a[1]) * t;
    }
    return out;
}

export function createTrack() {
    const curve = catmullRomClosed(WAYPOINTS, CATMULL_STEPS);
    const sampled = resampleClosed(curve);
    const N = sampled.count;
    const step = sampled.step;
    const L = sampled.length;
    const x = sampled.x;
    const z = sampled.z;
    const y = new Float32Array(N);
    const tx = new Float32Array(N);
    const tz = new Float32Array(N);
    const rx = new Float32Array(N);
    const rz = new Float32Array(N);
    const slope = new Float32Array(N);
    const frac = new Float32Array(N);
    const lake = new Uint8Array(N);
    const surfaces = new Uint8Array(N);

    for (let i = 0; i < N; i += 1) {
        frac[i] = (i * step) / L;
        const prev = (i - 1 + N) % N;
        const next = (i + 1) % N;
        let dx = x[next] - x[prev];
        let dz = z[next] - z[prev];
        const len = Math.hypot(dx, dz) || 1;
        dx /= len;
        dz /= len;
        tx[i] = dx;
        tz[i] = dz;
        rx[i] = -dz;
        rz[i] = dx;
        lake[i] = ellipseValue(x[i], z[i]) < 1 ? 1 : 0;
    }

    /* Contiguous lake crossing (there is only one). */
    let lakeStartIdx = -1;
    let lakeEndIdx = -1;
    let runStart = -1;
    for (let i = 0; i < N; i += 1) {
        if (lake[i] && runStart < 0) runStart = i;
        if ((!lake[i] || i === N - 1) && runStart >= 0) {
            const runEnd = lake[i] ? i : i - 1;
            if (runEnd - runStart > 40) {
                lakeStartIdx = runStart;
                lakeEndIdx = runEnd;
            }
            runStart = -1;
        }
    }
    if (lakeStartIdx < 0) {
        lakeStartIdx = Math.floor(N * 0.4);
        lakeEndIdx = Math.floor(N * 0.475);
    }
    const lakeStartFrac = lakeStartIdx / N;
    const lakeEndFrac = (lakeEndIdx + 1) / N;

    /* Elevation: designed climb, flat lake crossing, ridge and descent. */
    const rawY = buildElevation(frac, lakeStartFrac, lakeEndFrac);
    for (let i = 0; i < N; i += 1) y[i] = rawY[i];
    for (let i = lakeStartIdx; i <= lakeEndIdx; i += 1) y[i] = LAKE.y;

    /* Smooth slope over a 7 m window, circularly. */
    const rawSlope = new Float32Array(N);
    for (let i = 0; i < N; i += 1) {
        const a = (i - 1 + N) % N;
        const b = (i + 1) % N;
        rawSlope[i] = (y[b] - y[a]) / (2 * step);
    }
    for (let i = 0; i < N; i += 1) {
        let sum = 0;
        for (let k = -3; k <= 3; k += 1) sum += rawSlope[(i + k + N) % N];
        slope[i] = sum / 7;
    }
    for (let i = lakeStartIdx + 3; i <= lakeEndIdx - 3; i += 1) slope[i] = 0;

    /* Surface plan: every surface has a designed home on the lap.
       Entries are [endFraction, surface] starting from 0; each starts where
       the previous one ended, so there are no gaps or overlaps. */
    const zonePlan = [
        [0.055, SURFACE.ASPHALT],
        [0.09, SURFACE.SLUSH],
        [0.135, SURFACE.COMPACTED],
        [0.155, SURFACE.ICE],
        [0.225, SURFACE.COMPACTED],
        [0.245, SURFACE.ICE],
        [0.305, SURFACE.COMPACTED],
        [0.355, SURFACE.FRESH],
        [lakeStartFrac, SURFACE.COMPACTED],
        [lakeStartFrac + 0.008, SURFACE.COMPACTED],
        [lakeEndFrac - 0.008, SURFACE.ICE],
        [lakeEndFrac + 0.008, SURFACE.COMPACTED],
        [0.54, SURFACE.COMPACTED],
        [0.585, SURFACE.ICE],
        [0.63, SURFACE.COMPACTED],
        [0.70, SURFACE.FRESH],
        [0.765, SURFACE.COMPACTED],
        [0.79, SURFACE.ICE],
        [0.86, SURFACE.FRESH],
        [0.93, SURFACE.COMPACTED],
        [0.972, SURFACE.SLUSH],
        [1.0, SURFACE.ASPHALT]
    ];
    const zones = [];
    let zoneCursor = 0;
    zonePlan.forEach(([endFrac, type]) => {
        const start = clamp(Math.round(zoneCursor * N), 0, N);
        const end = clamp(Math.round(endFrac * N), 0, N);
        if (end <= start) return;
        zoneCursor = endFrac;
        if (zones.length && zones[zones.length - 1].type === type && zones[zones.length - 1].end === start) {
            zones[zones.length - 1].end = end;
            zones[zones.length - 1].endFrac = end / N;
        } else {
            zones.push({ start, end, type, startFrac: start / N, endFrac: end / N });
        }
    });
    if (!zones.length || zones[zones.length - 1].end < N) {
        const start = zones.length ? zones[zones.length - 1].end : 0;
        if (zones.length && zones[zones.length - 1].type === SURFACE.ASPHALT) {
            zones[zones.length - 1].end = N;
            zones[zones.length - 1].endFrac = 1;
        } else {
            zones.push({ start, end: N, type: SURFACE.ASPHALT, startFrac: start / N, endFrac: 1 });
        }
    }
    zones.forEach((zone) => {
        for (let i = zone.start; i < zone.end; i += 1) surfaces[i] = zone.type;
    });

    /* Spatial hash over 1 m samples. */
    const grid = new Array(GRID_DIM * GRID_DIM);
    const cellOf = (v) => clamp(Math.floor((v - GRID_MIN) / GRID_CELL), 0, GRID_DIM - 1);
    for (let i = 0; i < N; i += 1) {
        const gx = cellOf(x[i]);
        const gz = cellOf(z[i]);
        const key = gx + gz * GRID_DIM;
        if (!grid[key]) grid[key] = [];
        grid[key].push(i);
    }

    const tmpNearest = {
        i: 0, s: 0, frac: 0, lat: 0, y: 0, tx: 1, tz: 0, rx: 0, rz: 1, slope: 0, dist: 0
    };

    function nearest(px, pz, out = tmpNearest) {
        const cx = cellOf(px);
        const cz = cellOf(pz);
        let best = -1;
        let bestD2 = Infinity;
        for (let r = 0; r <= GRID_DIM; r += 1) {
            const x0 = cx - r;
            const x1 = cx + r;
            const z0 = cz - r;
            const z1 = cz + r;
            for (let gz = Math.max(0, z0); gz <= Math.min(GRID_DIM - 1, z1); gz += 1) {
                const edgeRow = gz === z0 || gz === z1;
                for (let gx = Math.max(0, x0); gx <= Math.min(GRID_DIM - 1, x1); gx += 1) {
                    if (r > 0 && !edgeRow && gx !== x0 && gx !== x1) continue;
                    const list = grid[gx + gz * GRID_DIM];
                    if (!list) continue;
                    for (let k = 0; k < list.length; k += 1) {
                        const idx = list[k];
                        const dx = px - x[idx];
                        const dz = pz - z[idx];
                        const d2 = dx * dx + dz * dz;
                        if (d2 < bestD2) {
                            bestD2 = d2;
                            best = idx;
                        }
                    }
                }
            }
            if (best >= 0 && bestD2 <= (r * GRID_CELL) * (r * GRID_CELL)) break;
        }
        if (best < 0) best = 0;

        /* Continuous projection onto the two segments touching the nearest sample. */
        let segBest = best;
        let segT = 0;
        let segD2 = Infinity;
        let segQx = x[best];
        let segQz = z[best];
        for (let k = -1; k <= 0; k += 1) {
            const a = (best + k + N) % N;
            const b = (a + 1) % N;
            const dx = x[b] - x[a];
            const dz = z[b] - z[a];
            const len2 = dx * dx + dz * dz || 1;
            const t = clamp(((px - x[a]) * dx + (pz - z[a]) * dz) / len2, 0, 1);
            const qx = x[a] + dx * t;
            const qz = z[a] + dz * t;
            const ex = px - qx;
            const ez = pz - qz;
            const d2 = ex * ex + ez * ez;
            if (d2 < segD2) {
                segD2 = d2;
                segBest = a;
                segT = t;
                segQx = qx;
                segQz = qz;
            }
        }
        const bIdx = (segBest + 1) % N;
        const sRaw = (segBest + segT) * step;
        const sWrapped = sRaw >= L ? sRaw - L : sRaw;
        let stx = tx[segBest] + (tx[bIdx] - tx[segBest]) * segT;
        let stz = tz[segBest] + (tz[bIdx] - tz[segBest]) * segT;
        const sl = Math.hypot(stx, stz) || 1;
        stx /= sl;
        stz /= sl;
        const srx = -stz;
        const srz = stx;
        out.i = segBest;
        out.s = sWrapped;
        out.frac = (sRaw >= L ? sRaw - L : sRaw) / L;
        out.lat = (px - segQx) * srx + (pz - segQz) * srz;
        out.y = y[segBest] + (y[bIdx] - y[segBest]) * segT;
        out.tx = stx;
        out.tz = stz;
        out.rx = srx;
        out.rz = srz;
        out.slope = slope[segBest] + (slope[bIdx] - slope[segBest]) * segT;
        out.dist = Math.sqrt(segD2);
        return out;
    }

    /* Gate definitions. */
    const startS = ((N - 3) % N) * step;
    const gates = GATE_FRACTIONS.map((gFrac, index) => {
        const i = Math.round(gFrac * N) % N;
        const s = i * step;
        const p = ((s - startS) % L + L) % L;
        return {
            index,
            label: String(index + 1).padStart(2, '0'),
            frac: gFrac,
            i,
            s,
            p,
            x: x[i],
            z: z[i],
            y: y[i],
            tx: tx[i],
            tz: tz[i],
            rx: rx[i],
            rz: rz[i],
            halfWidth: GATE_HALF_WIDTH
        };
    }).sort((a, b) => a.p - b.p);
    gates.forEach((gate, index) => {
        gate.index = index;
        gate.label = String(index + 1).padStart(2, '0');
    });

    return {
        N, L, step, x, z, y, tx, tz, rx, rz, slope, frac, lake, surfaces, zones,
        lakeStartIdx, lakeEndIdx, lakeStartFrac, lakeEndFrac,
        lakeStartS: lakeStartIdx * step,
        lakeEndS: lakeEndIdx * step,
        startS,
        startIdx: (N - 3 + N) % N,
        gates,
        lakeInfo: LAKE,
        nearest,
        surfaceAt(i, lat) {
            if (Math.abs(lat) > ROAD_HALF + 0.18) return SURFACE.OFFROAD;
            return surfaces[((i % N) + N) % N];
        },
        worldHalf: TRACK_WORLD_HALF
    };
}

/* Wrap a shortest signed delta between two arc-length positions. */
export function wrapDelta(delta, length) {
    let d = delta;
    if (d > length / 2) d -= length;
    if (d < -length / 2) d += length;
    return d;
}

const lerp = (a, b, t) => a + (b - a) * t;

export { clamp, lerp, smoothstep };
