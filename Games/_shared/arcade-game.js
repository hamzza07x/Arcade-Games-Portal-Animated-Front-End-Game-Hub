/* ==========================================================================
   Arcade Games Portal — shared game utilities
   Theme persistence, local bests, formatting and small UI helpers.
   ========================================================================== */

(() => {
    'use strict';

    const THEME_KEY = 'arcade-theme';
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const storage = {
        get(key, fallback = null) {
            try {
                const value = localStorage.getItem(key);
                return value === null ? fallback : value;
            } catch (error) {
                return fallback;
            }
        },
        set(key, value) {
            try {
                localStorage.setItem(key, value);
                return true;
            } catch (error) {
                return false;
            }
        }
    };

    const currentTheme = () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    const syncToggles = () => {
        const isDark = currentTheme() === 'dark';
        const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
        document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
        });
        if (themeMeta) themeMeta.setAttribute('content', isDark ? '#090c0a' : '#f1eee6');
    };

    const applyTheme = (theme, persist = false) => {
        root.setAttribute('data-theme', theme);
        syncToggles();
        if (persist) storage.set(THEME_KEY, theme);
    };

    applyTheme(currentTheme());

    document.addEventListener('click', (event) => {
        const toggle = event.target.closest('[data-theme-toggle]');
        if (!toggle) return;
        applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });

    const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
    const onSystemTheme = (event) => {
        if (!storage.get(THEME_KEY)) applyTheme(event.matches ? 'light' : 'dark');
    };
    if (typeof systemTheme.addEventListener === 'function') {
        systemTheme.addEventListener('change', onSystemTheme);
    } else if (typeof systemTheme.addListener === 'function') {
        systemTheme.addListener(onSystemTheme);
    }

    /* ---------------------------------------------------------------------
       Local bests
       --------------------------------------------------------------------- */

    const parseNumber = (value) => {
        if (value === null || value === '' || value === undefined) return null;
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    };

    const readBest = (key, mode = 'max') => {
        if (!key) return null;
        const value = parseNumber(storage.get(key));
        if (value === null || value <= 0) return null;
        return value;
    };

    const writeBest = (key, value, mode = 'max') => {
        const numeric = parseNumber(value);
        if (!key || numeric === null || numeric <= 0) {
            return { best: readBest(key, mode), isRecord: false };
        }
        const previous = readBest(key, mode);
        const isRecord = previous === null || (mode === 'min' ? numeric < previous : numeric > previous);
        if (isRecord) storage.set(key, String(numeric));
        return { best: isRecord ? numeric : previous, isRecord };
    };

    /* ---------------------------------------------------------------------
       Formatting
       --------------------------------------------------------------------- */

    const formatTime = (seconds) => {
        const whole = Math.max(0, Math.round(Number(seconds) || 0));
        const minutes = Math.floor(whole / 60);
        const rest = whole % 60;
        return minutes > 0 ? `${minutes}:${String(rest).padStart(2, '0')}` : `${rest}s`;
    };

    const formatLap = (seconds) => {
        const numeric = Math.max(0, Number(seconds) || 0);
        if (numeric < 60) return `${numeric.toFixed(2)}s`;
        const minutes = Math.floor(numeric / 60);
        const rest = numeric - minutes * 60;
        return `${minutes}:${rest.toFixed(2).padStart(5, '0')}`;
    };

    const formatBest = (value, format = 'score') => {
        if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
        const numeric = Number(value);
        switch (format) {
            case 'time':
                return formatTime(numeric);
            case 'lap':
                return formatLap(numeric);
            case 'clock':
                return formatClock(numeric);
            case 'ms':
                return `${Math.round(numeric)} ms`;
            case 'moves':
                return `${Math.round(numeric)} moves`;
            case 'wins':
                return `${Math.round(numeric)} wins`;
            case 'streak':
                return `${Math.round(numeric)}`;
            case 'level':
                return `Level ${Math.round(numeric)}`;
            case 'score':
            default:
                return Math.round(numeric).toLocaleString('en-US');
        }
    };

    const formatClock = (seconds) => {
        const whole = Math.max(0, Math.ceil(Number(seconds) || 0));
        return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
    };

    /* ---------------------------------------------------------------------
       UI helpers
       --------------------------------------------------------------------- */

    let toastTimer = 0;
    const toast = (message) => {
        if (!message) return;
        let element = document.querySelector('.g-toast');
        if (!element) {
            element = document.createElement('div');
            element.className = 'g-toast';
            element.setAttribute('role', 'status');
            element.setAttribute('aria-live', 'polite');
            document.body.appendChild(element);
        }
        element.textContent = message;
        window.clearTimeout(toastTimer);
        window.requestAnimationFrame(() => element.classList.add('is-visible'));
        toastTimer = window.setTimeout(() => element.classList.remove('is-visible'), 2200);
    };

    const vibrate = (pattern = 8) => {
        if (typeof navigator.vibrate === 'function') {
            try {
                navigator.vibrate(pattern);
            } catch (error) {
                /* Vibration is optional. */
            }
        }
    };

    const debounce = (callback, delay = 120) => {
        let timer = 0;
        return (...args) => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => callback(...args), delay);
        };
    };

    window.ArcadeGame = {
        storage,
        readBest,
        writeBest,
        formatTime,
        formatBest,
        formatClock,
        toast,
        vibrate,
        debounce,
        getTheme: currentTheme,
        setTheme: applyTheme
    };
})();
