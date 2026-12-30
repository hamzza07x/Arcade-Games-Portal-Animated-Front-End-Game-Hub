/* ==========================================================================
   SNOW RALLY — vehicle dynamics
   A compact arcade-sim rally model: a bicycle steering core limited by
   available lateral grip, a world-space velocity vector that carries slide
   and drift, per-surface grip / traction / drag tables, handbrake oversteer,
   snowbank collision and lap progress. No allocations inside step().
   ========================================================================== */

import { BANK_LIMIT, ROAD_HALF, SURFACE, wrapDelta } from './track.js';

export const SURFACES = [
    {
        id: 'asphalt', name: 'Asphalt', short: 'Tarmac',
        grip: 9.5, yawGrip: 1.0, traction: 1.0, brake: 1.0,
        drag: 0.0008, roll: 0.25, spray: 0.12, hiss: 0.25
    },
    {
        id: 'compacted', name: 'Compacted snow', short: 'Packed snow',
        grip: 6.6, yawGrip: 0.8, traction: 0.93, brake: 0.82,
        drag: 0.0010, roll: 0.34, spray: 0.65, hiss: 0.75
    },
    {
        id: 'fresh', name: 'Fresh snow', short: 'Powder',
        grip: 5.2, yawGrip: 0.64, traction: 0.76, brake: 0.64,
        drag: 0.0022, roll: 0.95, spray: 1.0, hiss: 0.9
    },
    {
        id: 'ice', name: 'Ice', short: 'Glare ice',
        grip: 1.35, yawGrip: 0.38, traction: 0.44, brake: 0.34,
        drag: 0.0006, roll: 0.06, spray: 0.22, hiss: 0.45
    },
    {
        id: 'slush', name: 'Slush', short: 'Slush',
        grip: 4.3, yawGrip: 0.58, traction: 0.74, brake: 0.66,
        drag: 0.0026, roll: 1.35, spray: 0.9, hiss: 0.7
    },
    {
        id: 'offroad', name: 'Deep snow', short: 'Deep snow',
        grip: 4.6, yawGrip: 0.5, traction: 0.58, brake: 0.6,
        drag: 0.0060, roll: 3.0, spray: 1.0, hiss: 0.85
    }
];

export const VEHICLE = {
    WHEELBASE: 2.55,
    ENGINE_ACCEL: 11.4,
    ENGINE_TOP: 48.5,
    REVERSE_ACCEL: 6.8,
    REVERSE_MAX: 11.0,
    BRAKE_ACCEL: 15.8,
    WHEEL_RADIUS: 0.365,
    GEAR_BANDS: [0, 12.5, 23.5, 33.5, 41.5, 60]
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createVehicle(track) {
    const _near = {
        i: 0, s: 0, frac: 0, lat: 0, y: 0, tx: 1, tz: 0, rx: 0, rz: 1, slope: 0, dist: 0
    };

    const vehicle = {
        track,
        x: 0, z: 0, y: 0,
        yaw: 0, yawRate: 0,
        vx: 0, vz: 0,
        steer: 0, thr: 0, brk: 0, handbrake: false,
        u: 0, w: 0, speed: 0, speedKmh: 0,
        s: 0, frac: 0, lat: 0, trackIdx: 0, slopeF: 0,
        progress: 0, prevS: 0, laps: 0,
        surface: 0, gripMul: 1,
        latAccel: 0, longAccel: 0,
        slip: 0, drift: 0, wheelSlip: 0,
        braking: false, handbrakeOn: false, reversing: false, drifting: false,
        gear: 0, rpm: 0.2,
        impact: 0, impactSide: 0, impactX: 0, impactY: 0, impactZ: 0,
        onRoad: true,

        reset() {
            const idx = track.startIdx;
            this.x = track.x[idx];
            this.z = track.z[idx];
            this.yaw = Math.atan2(track.tx[idx], track.tz[idx]);
            this.yawRate = 0;
            this.vx = 0;
            this.vz = 0;
            this.steer = 0;
            this.thr = 0;
            this.brk = 0;
            this.handbrake = false;
            this.u = 0;
            this.w = 0;
            this.speed = 0;
            this.speedKmh = 0;
            this.progress = 0;
            this.laps = 0;
            this.latAccel = 0;
            this.longAccel = 0;
            this.slip = 0;
            this.drift = 0;
            this.wheelSlip = 0;
            this.braking = false;
            this.handbrakeOn = false;
            this.reversing = false;
            this.drifting = false;
            this.impact = 0;
            this.impactSide = 0;
            this.gear = 0;
            this.rpm = 0.2;
            const nr = track.nearest(this.x, this.z, _near);
            this.s = nr.s;
            this.prevS = nr.s;
            this.frac = nr.frac;
            this.lat = nr.lat;
            this.trackIdx = nr.i;
            this.y = nr.y;
            this.slopeF = 0;
            this.surface = track.surfaceAt(nr.i, nr.lat);
            this.gripMul = 1;
            this.onRoad = true;
            return this;
        },

        /* Place the car back on the centre line at its current progress. */
        recover() {
            const nr = track.nearest(this.x, this.z, _near);
            const idx = nr.i;
            this.x = track.x[idx];
            this.z = track.z[idx];
            this.yaw = Math.atan2(track.tx[idx], track.tz[idx]);
            this.yawRate = 0;
            this.vx = 0;
            this.vz = 0;
            this.u = 0;
            this.w = 0;
            this.steer = 0;
            this.thr = 0;
            this.brk = 0;
            this.impact = 0;
            // Keep prevS aligned so recovery never counts as travelled distance.
            const fresh = track.nearest(this.x, this.z, _near);
            this.prevS = fresh.s;
            this.s = fresh.s;
            this.frac = fresh.frac;
            this.lat = 0;
            this.trackIdx = fresh.i;
            this.y = fresh.y;
            this.speed = 0;
            this.speedKmh = 0;
        },

        step(dt, input, gripMul = 1) {
            const L = track.L;
            const surfaceFactor = gripMul;

            /* Smooth driver inputs. */
            const smooth = 1 - Math.exp(-9 * dt);
            const thrTarget = clamp(input.throttle || 0, 0, 1);
            const brkTarget = clamp(input.brake || 0, 0, 1);
            this.thr += (thrTarget - this.thr) * smooth;
            this.brk += (brkTarget - this.brk) * smooth;
            const steerTarget = clamp(input.steer || 0, -1, 1);
            const steerRate = steerTarget === 0 ? 7.5 : 4.6;
            this.steer += (steerTarget - this.steer) * (1 - Math.exp(-steerRate * dt));
            const hb = Boolean(input.handbrake) && Math.abs(this.u) > 0.15;
            this.handbrakeOn = hb;

            /* Surface under the car. */
            let nr = track.nearest(this.x, this.z, _near);
            const surfaceIdx = track.surfaceAt(nr.i, nr.lat);
            const surf = SURFACES[surfaceIdx];
            this.surface = surfaceIdx;
            this.onRoad = Math.abs(nr.lat) <= ROAD_HALF + 0.18;
            this.gripMul = surfaceFactor;

            /* Orientation frame: forward = local +Z, right = local -X. */
            let fx = Math.sin(this.yaw);
            let fz = Math.cos(this.yaw);
            let rxv = -fz;
            let rzv = fx;
            let u = this.vx * fx + this.vz * fz;
            let w = this.vx * rxv + this.vz * rzv;
            const prevU = u;

            /* Steering: bicycle model capped by available lateral grip. */
            const speedAbs = Math.abs(u);
            const steerLimit = 0.56 / (1 + speedAbs * 0.085);
            const yawGrip = surf.yawGrip * (0.55 + 0.45 * surfaceFactor);
            let yawMax = (17.5 * yawGrip) / Math.max(speedAbs, 4);
            if (hb) yawMax *= 1.5;
            const bike = (u / VEHICLE.WHEELBASE) * Math.tan(-this.steer * steerLimit);
            const targetYawRate = clamp(bike, -yawMax, yawMax);
            const yawResponse = 10 * (0.42 + 0.58 * surf.yawGrip);
            this.yawRate += (targetYawRate - this.yawRate) * (1 - Math.exp(-yawResponse * dt));
            if (hb) {
                this.yawRate += -this.steer * 1.15 * dt * clamp(speedAbs / 16, 0, 1);
            }
            if (speedAbs < 0.25 && this.thr < 0.05) this.yawRate *= Math.exp(-12 * dt);
            this.yaw += this.yawRate * dt;

            fx = Math.sin(this.yaw);
            fz = Math.cos(this.yaw);
            rxv = -fz;
            rzv = fx;
            u = this.vx * fx + this.vz * fz;
            w = this.vx * rxv + this.vz * rzv;

            /* Longitudinal: engine, brake / reverse, handbrake, drag, slope. */
            let accel = 0;
            let brakingNow = false;
            if (this.thr > 0.01) {
                if (u < -0.4) {
                    accel += VEHICLE.BRAKE_ACCEL * surf.brake * surfaceFactor * this.thr;
                } else {
                    const curve = Math.max(0, 1 - Math.pow(Math.max(u, 0) / VEHICLE.ENGINE_TOP, 2));
                    accel += VEHICLE.ENGINE_ACCEL * surf.traction * surfaceFactor * this.thr * curve * (hb ? 0.55 : 1);
                }
            }
            if (this.brk > 0.01) {
                if (u > 0.45) {
                    const decel = VEHICLE.BRAKE_ACCEL * surf.brake * surfaceFactor * this.brk;
                    const du = decel * dt;
                    u = u <= du ? 0 : u - du;
                    brakingNow = true;
                } else {
                    const reverseSpeed = Math.abs(Math.min(u, 0));
                    const revCurve = Math.max(0, 1 - reverseSpeed / VEHICLE.REVERSE_MAX);
                    u -= VEHICLE.REVERSE_ACCEL * surf.traction * surfaceFactor * this.brk * (0.35 + 0.65 * revCurve) * dt;
                    u = Math.max(-VEHICLE.REVERSE_MAX, u);
                }
            }
            if (accel !== 0) u += accel * dt;

            if (hb) {
                const hbDecel = (2.2 + 6.0 * surf.traction * surfaceFactor);
                const du = hbDecel * dt;
                if (Math.abs(u) <= du) u = 0;
                else u -= Math.sign(u) * du;
                brakingNow = true;
            }

            /* Rolling resistance, aerodynamic drag and gentle engine braking. */
            const engineOn = this.thr > 0.05 && u >= 0;
            const rollScale = engineOn ? 0.35 : 1;
            const dragAcc = surf.drag * u * Math.abs(u) + surf.roll * rollScale * Math.sign(u)
                + (!engineOn && this.thr <= 0.05 ? 0.045 * u : 0);
            if (Math.abs(u) < 0.25 && this.thr <= 0.02 && this.brk <= 0.02) {
                u = 0;
            } else {
                const du = dragAcc * dt;
                if (this.thr <= 0.02 && this.brk <= 0.02 && Math.abs(u) <= Math.abs(du)) u = 0;
                else u -= du;
            }

            /* Gravity along the designed gradient. */
            const dotT = fx * nr.tx + fz * nr.tz;
            const slopeF = nr.slope * dotT;
            u -= 9.81 * 0.6 * slopeF * dt;

            /* Lateral grip: how quickly the velocity vector realigns with the nose. */
            let latGrip = surf.grip * surfaceFactor;
            if (hb) latGrip *= 0.3;
            if (Math.abs(u) < 2.5) latGrip = Math.max(latGrip, 8);
            w *= Math.exp(-latGrip * dt);
            if (Math.abs(w) > 1) {
                u -= Math.sign(u) * Math.min(Math.abs(u), Math.abs(w) * 0.03 * dt * 60 * 0.016);
            }

            if (Math.abs(u) < 0.02) u = 0;
            if (Math.abs(w) < 0.02) w = 0;

            this.vx = fx * u + rxv * w;
            this.vz = fz * u + rzv * w;
            this.x += this.vx * dt;
            this.z += this.vz * dt;

            /* Snowbank boundary: push back, bounce, scrub speed, fire impact. */
            nr = track.nearest(this.x, this.z, _near);
            this.impact = 0;
            if (Math.abs(nr.lat) > BANK_LIMIT) {
                const side = Math.sign(nr.lat);
                const over = Math.abs(nr.lat) - BANK_LIMIT;
                this.x -= nr.rx * side * over;
                this.z -= nr.rz * side * over;
                const vn = this.vx * nr.rx * side + this.vz * nr.rz * side;
                if (vn > 0) {
                    this.vx -= nr.rx * side * vn * 1.28;
                    this.vz -= nr.rz * side * vn * 1.28;
                    const scrub = clamp(1 - (0.07 + vn * 0.022), 0.7, 0.96);
                    this.vx *= scrub;
                    this.vz *= scrub;
                    if (vn > 1.1) {
                        this.impact = vn;
                        this.impactSide = side;
                        this.impactX = this.x + nr.rx * side * 0.95;
                        this.impactY = nr.y + 0.45;
                        this.impactZ = this.z + nr.rz * side * 0.95;
                    }
                }
                const scrape = Math.exp(-1.1 * dt);
                this.vx *= scrape;
                this.vz *= scrape;
                nr.lat = side * BANK_LIMIT;
            }

            /* Final decomposition + telemetry. */
            const u2 = this.vx * fx + this.vz * fz;
            const w2 = this.vx * rxv + this.vz * rzv;
            this.u = u2;
            this.w = w2;
            this.speed = Math.hypot(this.vx, this.vz);
            this.speedKmh = this.speed * 3.6;
            this.s = nr.s;
            this.frac = nr.frac;
            this.lat = nr.lat;
            this.trackIdx = nr.i;
            this.y = nr.y;
            this.slopeF = slopeF;
            this.latAccel = u2 * this.yawRate;
            this.longAccel += ((u2 - prevU) / Math.max(dt, 1e-4) - this.longAccel) * (1 - Math.exp(-6 * dt));
            this.slip = Math.abs(Math.atan2(w2, Math.max(Math.abs(u2), 2.5)));
            this.drift = clamp((Math.abs(w2) - 1.1) / 6.5, 0, 1);
            this.drifting = this.drift > 0.16;
            this.wheelSlip = clamp(Math.max(this.drift, (brakingNow && surf.spray > 0.4 ? 0.32 * surf.spray : 0), (hb ? 0.55 : 0)), 0, 1);
            this.braking = brakingNow;
            this.reversing = u2 < -0.4;

            /* Gear + rpm for the HUD and engine synth. */
            const bands = VEHICLE.GEAR_BANDS;
            let gear = 0;
            let rpm = 0.2;
            if (u2 < -0.4) {
                gear = -1;
                rpm = 0.25 + clamp(-u2 / VEHICLE.REVERSE_MAX, 0, 1) * 0.55 + this.thr * 0.1;
            } else if (u2 > 0.35) {
                gear = 1;
                for (let g = 1; g < bands.length - 1; g += 1) {
                    if (u2 >= bands[g]) gear = g + 1;
                }
                const lo = bands[gear - 1];
                const hi = bands[Math.min(gear, bands.length - 1)];
                rpm = 0.3 + clamp((u2 - lo) / (hi - lo), 0, 1) * 0.55 + this.thr * 0.14;
            } else {
                rpm = 0.2 + this.thr * 0.35;
            }
            this.gear = gear;
            this.rpm = clamp(rpm, 0.15, 1.05);

            /* Lap progress in metres from the start line. */
            const ds = wrapDelta(nr.s - this.prevS, L);
            this.progress += ds;
            this.prevS = nr.s;
            if (this.progress < -8) this.progress = -8;
            return this;
        }
    };

    vehicle.reset();
    return vehicle;
}

export { clamp as clampPhysics, SURFACE };
