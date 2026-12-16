/* ==========================================================================
   Arcade Games Portal — tiny shared Web Audio synth
   No audio files. Short oscillator envelopes for jumps, hits, pickups and
   level-clear chords. The context is only created after a user gesture.
   ========================================================================== */

(() => {
    'use strict';

    let context = null;
    let master = null;
    let muted = false;

    try {
        muted = localStorage.getItem('arcade-muted') === '1';
    } catch (error) {
        muted = false;
    }

    const ensure = () => {
        if (!context) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return null;
            context = new AudioContext();
            master = context.createGain();
            master.gain.value = muted ? 0 : .5;
            master.connect(context.destination);
        }
        if (context.state === 'suspended') context.resume().catch(() => {});
        return context;
    };

    const unlock = () => {
        ensure();
    };

    const tone = ({
        freq = 440,
        end = null,
        type = 'sine',
        duration = .16,
        gain = .18,
        delay = 0,
        curve = 'exp'
    } = {}) => {
        if (muted) return;
        const ctx = ensure();
        if (!ctx || !master) return;
        const start = ctx.currentTime + delay;
        const oscillator = ctx.createOscillator();
        const envelope = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(Math.max(20, freq), start);
        if (end && typeof oscillator.frequency.exponentialRampToValueAtTime === 'function') {
            oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), start + duration);
        }
        envelope.gain.setValueAtTime(0.0001, start);
        envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, gain), start + Math.min(.02, duration * .2));
        if (curve === 'exp') {
            envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        } else {
            envelope.gain.linearRampToValueAtTime(0.0001, start + duration);
        }
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.start(start);
        oscillator.stop(start + duration + .02);
    };

    const noise = (duration = .18, gain = .12) => {
        if (muted) return;
        const ctx = ensure();
        if (!ctx || !master) return;
        const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let index = 0; index < length; index += 1) {
            data[index] = (Math.random() * 2 - 1) * (1 - index / length);
        }
        const source = ctx.createBufferSource();
        const envelope = ctx.createGain();
        source.buffer = buffer;
        envelope.gain.value = gain;
        source.connect(envelope);
        envelope.connect(master);
        source.start();
    };

    const setMuted = (value) => {
        muted = Boolean(value);
        try {
            localStorage.setItem('arcade-muted', muted ? '1' : '0');
        } catch (error) {
            /* Storage may be unavailable. */
        }
        if (master && context) {
            master.gain.setTargetAtTime(muted ? 0 : .5, context.currentTime, .02);
        }
    };

    const API = {
        unlock,
        isMuted: () => muted,
        setMuted,
        toggleMuted: () => {
            setMuted(!muted);
            return muted;
        },
        tone,
        noise,
        click: () => tone({ freq: 420, end: 520, type: 'triangle', duration: .06, gain: .08 }),
        start: () => {
            tone({ freq: 330, end: 660, type: 'triangle', duration: .22, gain: .12 });
            tone({ freq: 660, end: 880, type: 'sine', duration: .2, gain: .07, delay: .08 });
        },
        jump: () => tone({ freq: 300, end: 620, type: 'triangle', duration: .16, gain: .1 }),
        doubleJump: () => tone({ freq: 480, end: 780, type: 'triangle', duration: .14, gain: .09 }),
        pickup: () => {
            tone({ freq: 780, end: 1180, type: 'sine', duration: .1, gain: .1 });
            tone({ freq: 1180, end: 1560, type: 'sine', duration: .08, gain: .06, delay: .05 });
        },
        key: () => {
            tone({ freq: 620, end: 930, type: 'triangle', duration: .12, gain: .11 });
            tone({ freq: 930, end: 1240, type: 'sine', duration: .12, gain: .08, delay: .07 });
        },
        checkpoint: () => {
            tone({ freq: 520, end: 780, type: 'sine', duration: .14, gain: .1 });
            tone({ freq: 780, end: 1040, type: 'sine', duration: .16, gain: .08, delay: .1 });
        },
        shift: () => tone({ freq: 260, end: 420, type: 'square', duration: .1, gain: .055 }),
        hit: () => {
            tone({ freq: 150, end: 60, type: 'sawtooth', duration: .28, gain: .13 });
            noise(.16, .07);
        },
        bounce: () => tone({ freq: 220, end: 380, type: 'sine', duration: .08, gain: .05 }),
        power: () => {
            tone({ freq: 520, end: 1040, type: 'triangle', duration: .22, gain: .1 });
            tone({ freq: 780, end: 1560, type: 'sine', duration: .2, gain: .06, delay: .08 });
        },
        lose: () => {
            tone({ freq: 320, end: 140, type: 'triangle', duration: .4, gain: .12 });
            tone({ freq: 240, end: 90, type: 'sine', duration: .5, gain: .09, delay: .1 });
        },
        win: () => {
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
                tone({ freq, type: 'triangle', duration: .34, gain: .09, delay: index * .11 });
            });
        }
    };

    window.ArcadeAudio = API;
})();
