/* ==========================================================================
   NEON RUSH — synthesized sound
   No audio files: every cue is built from Web Audio oscillators and a short
   generated noise buffer. The context is only created after a user gesture.
   ========================================================================== */

export function createAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    let context = null;
    let master = null;
    let muted = false;
    let noiseBuffer = null;

    const ensureContext = () => {
        if (muted || !AudioContextClass) return null;
        if (!context) {
            context = new AudioContextClass();
            master = context.createGain();
            master.gain.value = .22;
            const compressor = context.createDynamicsCompressor();
            compressor.threshold.value = -18;
            compressor.knee.value = 12;
            compressor.ratio.value = 6;
            compressor.attack.value = .003;
            compressor.release.value = .22;
            master.connect(compressor);
            compressor.connect(context.destination);
        }
        if (context.state === 'suspended') {
            context.resume().catch(() => {});
        }
        return context;
    };

    const noise = (ctx) => {
        if (noiseBuffer) return noiseBuffer;
        const length = Math.floor(ctx.sampleRate * .45);
        noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let index = 0; index < length; index += 1) {
            data[index] = (Math.random() * 2 - 1) * (1 - index / length);
        }
        return noiseBuffer;
    };

    const tone = ({
        type = 'sine',
        from = 440,
        to = from,
        duration = .12,
        volume = .16,
        delay = 0
    } = {}) => {
        const ctx = ensureContext();
        if (!ctx || !master) return;
        const start = ctx.currentTime + Math.max(0, delay);
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(Math.max(20, from), start);
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), start + .014);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(start);
        oscillator.stop(start + duration + .03);
    };

    const burst = ({
        duration = .26,
        volume = .22,
        cutoff = 1400,
        delay = 0
    } = {}) => {
        const ctx = ensureContext();
        if (!ctx || !master) return;
        const start = ctx.currentTime + Math.max(0, delay);
        const source = ctx.createBufferSource();
        source.buffer = noise(ctx);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoff, start);
        filter.frequency.exponentialRampToValueAtTime(120, start + duration);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(Math.max(.0002, volume), start);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        source.start(start);
        source.stop(start + duration + .03);
    };

    return {
        unlock() {
            ensureContext();
        },
        setMuted(next) {
            muted = Boolean(next);
            if (!context) {
                if (!muted) ensureContext();
                return;
            }
            if (muted) {
                context.suspend().catch(() => {});
            } else {
                context.resume().catch(() => {});
            }
        },
        isMuted() {
            return muted;
        },
        pickup(combo = 0) {
            const step = Math.min(10, Math.max(0, combo));
            const base = 540 + step * 34;
            tone({ type: 'triangle', from: base, to: base * 1.5, duration: .09, volume: .12 });
            tone({ type: 'sine', from: base * 2, to: base * 2.25, duration: .07, volume: .06, delay: .03 });
        },
        nearMiss() {
            tone({ type: 'sine', from: 1320, to: 1760, duration: .06, volume: .05 });
        },
        hit() {
            burst({ duration: .38, volume: .35, cutoff: 2200 });
            tone({ type: 'sawtooth', from: 170, to: 54, duration: .32, volume: .18 });
            tone({ type: 'square', from: 92, to: 40, duration: .4, volume: .08, delay: .03 });
        },
        level() {
            [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
                tone({ type: 'triangle', from: frequency, to: frequency, duration: .18, volume: .11, delay: index * .085 });
            });
        },
        victory() {
            [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((frequency, index) => {
                tone({ type: 'triangle', from: frequency, to: frequency * 1.01, duration: .3, volume: .1, delay: index * .105 });
            });
            burst({ duration: .5, volume: .08, cutoff: 2600, delay: .3 });
        },
        gameOver() {
            [392, 329.63, 261.63, 196].forEach((frequency, index) => {
                tone({ type: 'sawtooth', from: frequency, to: frequency * .94, duration: .32, volume: .07, delay: index * .13 });
            });
            burst({ duration: .6, volume: .18, cutoff: 900, delay: .05 });
        },
        click() {
            tone({ type: 'square', from: 360, to: 300, duration: .05, volume: .045 });
        }
    };
}
