/* ==========================================================================
   SNOW RALLY — synthesized rally audio
   Everything is generated with Web Audio: a layered engine, surface hiss,
   wind, storm rumble and short musical cues. The context is only created
   after a user gesture, so autoplay policies are respected. If Web Audio is
   missing every method degrades to a silent no-op.
   ========================================================================== */

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    let ctx = null;
    let master = null;
    let engineNodes = null;
    let noiseBuffer = null;
    let muted = false;
    let volume = 0.8;
    let supportsAudio = Boolean(AudioContextClass);

    function createNoise(seconds = 2.2) {
        const length = Math.floor(ctx.sampleRate * seconds);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        /* Brown-ish noise: smoother for wind and tyre hiss. */
        let last = 0;
        for (let i = 0; i < length; i += 1) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.035 * white) / 1.035;
            data[i] = clamp(last * 3.2 + white * 0.25, -1, 1);
        }
        return buffer;
    }

    function loopNoise(filterType, frequency, q, gainValue) {
        const source = ctx.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.value = frequency;
        filter.Q.value = q;
        const gain = ctx.createGain();
        gain.gain.value = gainValue;
        source.connect(filter);
        filter.connect(gain);
        source.start();
        return { source, filter, gain };
    }

    function connectChain() {
        if (!supportsAudio || ctx) return;
        try {
            ctx = new AudioContextClass();
        } catch (error) {
            supportsAudio = false;
            ctx = null;
            return;
        }
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 16;
        compressor.ratio.value = 7;
        compressor.attack.value = 0.004;
        compressor.release.value = 0.22;
        master = ctx.createGain();
        master.gain.value = muted ? 0 : volume * 0.9;
        master.connect(compressor);
        compressor.connect(ctx.destination);

        noiseBuffer = createNoise(2.4);

        /* Engine: saw + hollow square + sub sine through a low-pass. */
        const osc1 = ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc1.frequency.value = 55;
        const osc2 = ctx.createOscillator();
        osc2.type = 'square';
        osc2.frequency.value = 82;
        osc2.detune.value = 9;
        const osc3 = ctx.createOscillator();
        osc3.type = 'sine';
        osc3.frequency.value = 27.5;
        const osc2Gain = ctx.createGain();
        osc2Gain.gain.value = 0.35;
        const osc3Gain = ctx.createGain();
        osc3Gain.gain.value = 0.7;
        const engineFilter = ctx.createBiquadFilter();
        engineFilter.type = 'lowpass';
        engineFilter.frequency.value = 520;
        engineFilter.Q.value = 1.4;
        const engineGain = ctx.createGain();
        engineGain.gain.value = 0.0001;
        osc1.connect(engineFilter);
        osc2.connect(osc2Gain);
        osc2Gain.connect(engineFilter);
        osc3.connect(osc3Gain);
        osc3Gain.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(master);
        osc1.start();
        osc2.start();
        osc3.start();
        engineNodes = { osc1, osc2, osc3, engineFilter, engineGain };

        /* Surface hiss: band-passed snow / ice scrape + high air. */
        const tire = loopNoise('bandpass', 1500, 0.7, 0.0001);
        const scrape = loopNoise('highpass', 3200, 0.5, 0.0001);
        const wind = loopNoise('lowpass', 420, 0.4, 0.0001);
        const storm = loopNoise('lowpass', 180, 0.8, 0.0001);
        const ambience = loopNoise('bandpass', 520, 0.5, 0.0001);
        engineNodes.tire = tire;
        engineNodes.scrape = scrape;
        engineNodes.wind = wind;
        engineNodes.storm = storm;
        engineNodes.ambience = ambience;
    }

    function resume() {
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    }

    function sustain(param, value, time = 0.07) {
        if (!ctx || !param) return;
        const v = Math.max(0.0001, value);
        param.setTargetAtTime(v, ctx.currentTime, time);
    }

    function tone({ type = 'sine', from = 440, to = from, duration = 0.14, gain = 0.16, delay = 0 }) {
        if (!ctx || !master || muted) return;
        const start = ctx.currentTime + Math.max(0, delay);
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(20, from), start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration);
        env.gain.setValueAtTime(0.0001, start);
        env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(env);
        env.connect(master);
        osc.start(start);
        osc.stop(start + duration + 0.04);
    }

    function burst({ duration = 0.3, gain = 0.2, cutoff = 1200, type = 'lowpass', delay = 0 }) {
        if (!ctx || !master || muted || !noiseBuffer) return;
        const start = ctx.currentTime + Math.max(0, delay);
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = type;
        filter.frequency.setValueAtTime(cutoff, start);
        filter.frequency.exponentialRampToValueAtTime(Math.max(80, cutoff * 0.25), start + duration);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, start);
        env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        src.connect(filter);
        filter.connect(env);
        env.connect(master);
        src.start(start);
        src.stop(start + duration + 0.05);
    }

    return {
        get available() {
            return supportsAudio;
        },
        unlock() {
            if (!supportsAudio) return;
            connectChain();
            resume();
        },
        suspend() {
            if (!ctx) return;
            ctx.suspend().catch(() => {});
        },
        resume() {
            resume();
        },
        setMuted(next) {
            muted = Boolean(next);
            if (master && ctx) sustain(master.gain, muted ? 0 : volume * 0.9, 0.04);
        },
        setVolume(next) {
            volume = clamp(Number(next) || 0, 0, 1);
            if (master && ctx) sustain(master.gain, muted ? 0 : volume * 0.9, 0.04);
        },
        isMuted() {
            return muted;
        },
        /* Called every frame with the live driving state. */
        update(s) {
            if (!ctx || !engineNodes || ctx.state !== 'running') return;
            const active = s.active ? 1 : 0;
            const throttle = active ? clamp(s.throttle, 0, 1) : 0;
            const rpm = clamp(s.rpm, 0.12, 1.1);
            const speed = clamp(s.speed / 46, 0, 1.25);
            const load = active ? 1 : 0;
            const idle = active ? 0 : 0.0;
            const base = 46 + rpm * 134 + throttle * 10;
            sustain(engineNodes.osc1.frequency, base, 0.05);
            sustain(engineNodes.osc2.frequency, base * 1.5, 0.05);
            sustain(engineNodes.osc3.frequency, base * 0.5, 0.05);
            sustain(engineNodes.engineFilter.frequency, (active ? 360 + throttle * 1250 + rpm * 760 : 220), 0.08);
            sustain(engineNodes.engineGain.gain, active ? (0.085 + throttle * 0.1 + rpm * 0.035 + idle) * 0.85 : 0.0001, 0.07);

            const hiss = active ? clamp(s.hiss, 0, 1) : 0;
            const slip = active ? clamp(s.slip, 0, 1) : 0;
            const tireAmount = active ? (0.035 + speed * 0.16) * (0.35 + hiss * 0.75 + slip * 0.8) : 0;
            sustain(engineNodes.tire.gain.gain, tireAmount, 0.09);
            sustain(engineNodes.tire.filter.frequency, 900 + hiss * 1300 + slip * 700, 0.1);
            sustain(engineNodes.scrape.gain.gain, active ? (slip * 0.11 + speed * hiss * 0.025) : 0.0001, 0.09);
            sustain(engineNodes.wind.gain.gain, active ? (iWind(speed, s.weather) * 0.26) : 0.0001, 0.16);
            sustain(engineNodes.wind.filter.frequency, 300 + speed * 500, 0.2);
            sustain(engineNodes.storm.gain.gain, 0.035 + s.weather * 0.1 + speed * 0.02, 0.25);
            sustain(engineNodes.ambience.gain.gain, active ? 0.014 + s.weather * 0.02 : 0.006, 0.3);
        },
        /* One-shot cues. */
        start() {
            this.unlock();
            burst({ duration: 0.3, gain: 0.16, cutoff: 900 });
            tone({ type: 'sawtooth', from: 70, to: 150, duration: 0.3, gain: 0.11 });
        },
        countdown(n) {
            tone({ type: 'square', from: n > 0 ? 440 : 880, to: n > 0 ? 440 : 880, duration: n > 0 ? 0.13 : 0.42, gain: 0.1 });
        },
        checkpoint(clean = true, index = 0) {
            const base = 620 + index * 28;
            tone({ type: 'triangle', from: base, to: base, duration: 0.16, gain: 0.12 });
            tone({ type: 'triangle', from: base * 1.5, to: base * 1.5, duration: 0.22, gain: 0.1, delay: 0.09 });
        },
        missed() {
            tone({ type: 'sawtooth', from: 210, to: 150, duration: 0.28, gain: 0.11 });
            tone({ type: 'square', from: 150, to: 110, duration: 0.32, gain: 0.07, delay: 0.08 });
            burst({ duration: 0.22, gain: 0.09, cutoff: 700 });
        },
        penaltyWarn() {
            tone({ type: 'square', from: 760, to: 760, duration: 0.07, gain: 0.06 });
        },
        finish(record = false) {
            const notes = record
                ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
                : [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((frequency, index) => {
                tone({ type: 'triangle', from: frequency, to: frequency, duration: 0.3, gain: 0.11, delay: index * 0.11 });
            });
            burst({ duration: 0.7, gain: 0.08, cutoff: 3200, delay: 0.25, type: 'bandpass' });
        },
        fail() {
            [392, 329.63, 261.63, 196].forEach((frequency, index) => {
                tone({ type: 'sawtooth', from: frequency, to: frequency * 0.94, duration: 0.34, gain: 0.075, delay: index * 0.14 });
            });
        },
        impact(strength = 0.5) {
            const s = clamp(strength, 0.15, 1);
            burst({ duration: 0.3 + s * 0.18, gain: 0.12 + s * 0.24, cutoff: 900 + s * 1400 });
            tone({ type: 'sine', from: 120 + s * 40, to: 42, duration: 0.26, gain: 0.12 + s * 0.16 });
          },
        recover() {
            burst({ duration: 0.25, gain: 0.1, cutoff: 1500, type: 'bandpass' });
        },
        click() {
            tone({ type: 'square', from: 420, to: 340, duration: 0.05, gain: 0.045 });
        },
        open() {
            tone({ type: 'triangle', from: 520, to: 660, duration: 0.1, gain: 0.06 });
        },
        close() {
            tone({ type: 'triangle', from: 520, to: 420, duration: 0.1, gain: 0.06 });
        }
    };
}

function iWind(speed, weather) {
    const base = speed * speed * 0.95;
    return clamp(base * (0.65 + weather * 0.55), 0, 1.4);
}
