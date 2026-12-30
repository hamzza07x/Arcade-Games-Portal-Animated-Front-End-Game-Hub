/* ==========================================================================
   Arcade Games Portal — shared gameplay shell
   Creates the full-screen chrome, HUD, start/pause/end overlays, local bests,
   sharing, theme and mute controls. Games supply the world and the loop.
   ========================================================================== */

(() => {
    'use strict';

    const game = window.ArcadeGame;
    const root = document.getElementById('gameRoot');
    if (!game || !root) return;

    const icons = {
        sun: '<svg class="gs-theme__sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2M5.5 5.5 7 7M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        moon: '<svg class="gs-theme__moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.2A8.1 8.1 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
        mute: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 7a7.4 7.4 0 0 1 0 10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path class="gs-mute__slash" d="m4 4 16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5v13M15 5.5v13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
        play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg>',
        arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        share: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="7" cy="12" r="2.5" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="6" r="2.5" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="18" r="2.5" stroke="currentColor" stroke-width="1.6"/><path d="m9.2 10.8 5.6-3.5M9.2 13.2l5.6 3.5" stroke="currentColor" stroke-width="1.6"/></svg>',
        restart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 10a8 8 0 1 1 2.2 7M4.5 4v6h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    const storage = game.storage;

    const escapeHtml = (value) => String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

    const number = (value) => Math.max(0, Math.round(Number(value) || 0));
    const scoreText = (value) => number(value).toLocaleString('en-US');
    const formattedBest = (value, format) => value === null || value === undefined
        ? 'No record yet'
        : game.formatBest(value, format);

    /* Local play count — only known cabinet ids, whole numbers, clamped. */
    const MAX_PLAYS = 999999;
    const KNOWN_IDS = ['neon-rush', 'skybound', 'cyber-maze', 'asteroid-escape', 'gravity-shift', 'snow-rally'];

    const recordPlay = (id) => {
        if (!KNOWN_IDS.includes(id)) return;
        const plays = {};
        try {
            const parsed = JSON.parse(storage.get('arcade-play-stats', '{}'));
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                KNOWN_IDS.forEach((known) => {
                    if (!Object.prototype.hasOwnProperty.call(parsed, known)) return;
                    const value = Math.floor(Number(parsed[known]));
                    if (Number.isFinite(value) && value > 0) plays[known] = Math.min(MAX_PLAYS, value);
                });
            }
        } catch (error) {
            /* Start from a clean tally if the stored value is unreadable. */
        }
        plays[id] = Math.min(MAX_PLAYS, (plays[id] || 0) + 1);
        storage.set('arcade-play-stats', JSON.stringify(plays));
    };

    /**
     * Mount the shared shell.
     * @param {object} config
     * @returns {object} shell API consumed by the game module
     */
    const mount = (config) => {
        const settings = {
            id: config.id,
            title: config.title,
            cabinet: config.cabinet || '01',
            kicker: config.kicker || 'Arcade cabinet',
            tagline: config.tagline || '',
            description: config.description || '',
            levels: Array.isArray(config.levels) ? config.levels : [],
            controls: Array.isArray(config.controls) ? config.controls : [],
            accent: config.accent || '#7cf5c8',
            accent2: config.accent2 || '#ffbe7a',
            bestKey: config.bestKey || `arcade-best-${config.id}`,
            bestMode: config.bestMode === 'min' ? 'min' : 'max',
            bestFormat: config.bestFormat || 'score',
            timeKey: config.timeKey || '',
            extraLabel: config.extraLabel || '',
            extraIcon: config.extraIcon || '',
            startNote: config.startNote || 'Keyboard and touch controls. Your records stay on this device.',
            touchHint: config.touchHint || ''
        };

        const levelCards = settings.levels.map((level, index) => `
            <article>
                <span>${String(index + 1).padStart(2, '0')}</span>
                <strong>${escapeHtml(level.name)}</strong>
                <small>${escapeHtml(level.sub || '')}</small>
            </article>`).join('');

        const controlRows = settings.controls.map((row) => `
            <span class="gs-hint__row">
                <span>${escapeHtml(row.label)}</span>
                <span class="gs-keys">${row.keys.map((key) => `<kbd>${escapeHtml(key)}</kbd>`).join('')}</span>
            </span>`).join('');

        const best = game.readBest(settings.bestKey, settings.bestMode);
        const startBest = formattedBest(best, settings.bestFormat);

        root.innerHTML = `
            <main class="gs-app" data-state="boot" data-game="${escapeHtml(settings.id)}">
                <canvas class="gs-canvas" id="gsCanvas" tabindex="-1" aria-label="${escapeHtml(settings.title)} gameplay canvas"></canvas>
                <div class="gs-atmosphere" aria-hidden="true"></div>

                <header class="gs-top">
                    <a class="gs-brand" href="../../index.html" aria-label="${escapeHtml(settings.title)} — ${escapeHtml(settings.kicker)}. Back to Arcade Games Portal home">
                        <img class="gs-brand__mark" src="../../assets/brand/logo-mark.svg" alt="" width="38" height="38">
                        <span class="gs-brand__text">
                            <strong>${escapeHtml(settings.title)}</strong>
                            <small>${escapeHtml(settings.kicker)}</small>
                        </span>
                    </a>
                    <div class="gs-top__actions">
                        <a class="gs-toplink" href="index.html">Overview</a>
                        <button class="gs-iconbtn gs-theme" type="button" data-theme-toggle aria-label="Switch theme" title="Switch theme">
                            ${icons.sun}${icons.moon}
                        </button>
                        <button class="gs-iconbtn" type="button" data-mute aria-label="Mute sound" aria-pressed="false" title="Mute sound">
                            ${icons.mute}
                        </button>
                        <button class="gs-iconbtn" type="button" data-pause aria-label="Pause game" title="Pause game" disabled>
                            ${icons.pause}
                        </button>
                    </div>
                </header>

                <section class="gs-hud" data-has-extra="${Boolean(settings.extraLabel)}" aria-label="Run status">
                    <div class="gs-stat gs-stat--score">
                        <span>Score</span>
                        <strong data-hud-score>0</strong>
                    </div>
                    <div class="gs-stat gs-stat--time">
                        <span>Time</span>
                        <strong data-hud-time>--:--</strong>
                    </div>
                    <div class="gs-stat gs-stat--level">
                        <span>Level</span>
                        <strong data-hud-level>01</strong>
                    </div>
                    ${settings.extraLabel ? `
                    <div class="gs-stat gs-stat--extra">
                        <span>${escapeHtml(settings.extraLabel)}</span>
                        <strong data-hud-extra>—</strong>
                    </div>` : ''}
                    <div class="gs-stat gs-stat--best">
                        <span>Best</span>
                        <strong data-hud-best>—</strong>
                    </div>
                </section>

                <section class="gs-screen gs-start is-open" id="gsStart" aria-labelledby="gsStartTitle">
                    <div class="gs-card gs-start__card">
                        <p class="gs-kicker"><span class="gs-live" aria-hidden="true"></span> Cabinet ${escapeHtml(settings.cabinet)} · ${escapeHtml(settings.kicker)}</p>
                        <h1 class="gs-title" id="gsStartTitle">${escapeHtml(settings.title)}</h1>
                        <p class="gs-tagline">${escapeHtml(settings.tagline)}</p>
                        <p class="gs-desc">${escapeHtml(settings.description)}</p>

                        <div class="gs-levels" aria-label="Three levels">
                            ${levelCards}
                        </div>

                        <div class="gs-start__actions">
                            <button class="gs-btn gs-btn--primary" type="button" data-start-btn disabled>
                                Loading world ${icons.arrow}
                            </button>
                            <a class="gs-btn gs-btn--ghost" href="../../explore.html">Arcade</a>
                        </div>

                        <div class="gs-start__meta">
                            <div class="gs-record">
                                <span>Personal best</span>
                                <strong data-start-best>${escapeHtml(startBest)}</strong>
                            </div>
                            <div class="gs-hint gs-hint--keys">${controlRows || 'Keyboard controls are built in.'}</div>
                            <div class="gs-hint gs-hint--touch">${escapeHtml(settings.touchHint || 'On-screen controls are built in.')}</div>
                        </div>
                        <p class="gs-start__note">${escapeHtml(settings.startNote)}</p>
                    </div>
                </section>

                <div class="gs-banner" data-banner aria-live="polite" aria-hidden="true">
                    <p class="gs-banner__kicker" data-banner-kicker>Level 01</p>
                    <h2 class="gs-banner__title" data-banner-title>Ready</h2>
                    <p class="gs-banner__sub" data-banner-sub>Go.</p>
                </div>

                <div class="gs-event" data-event role="status" aria-live="polite"></div>

                <section class="gs-screen gs-modal" id="gsPause" role="dialog" aria-labelledby="gsPauseTitle" aria-modal="true" aria-hidden="true" inert>
                    <div class="gs-card">
                        <p class="gs-kicker">Run paused</p>
                        <h2 id="gsPauseTitle">Take a breath.</h2>
                        <p class="gs-modal__text">The world holds while you do. Resume when the line feels right.</p>
                        <div class="gs-modal__actions">
                            <button class="gs-btn gs-btn--primary" type="button" data-resume>Resume run</button>
                            <button class="gs-btn gs-btn--ghost" type="button" data-restart>Restart ${icons.restart}</button>
                            <a class="gs-btn gs-btn--ghost" href="index.html">Overview</a>
                        </div>
                        <p class="gs-modal__hint"><kbd>P</kbd> or <kbd>Esc</kbd> to resume · <kbd>M</kbd> to mute</p>
                    </div>
                </section>

                <section class="gs-screen gs-modal" id="gsEnd" role="dialog" aria-labelledby="gsEndTitle" aria-modal="true" aria-hidden="true" inert>
                    <div class="gs-card gs-end">
                        <p class="gs-kicker" data-end-kicker>Run complete</p>
                        <h2 id="gsEndTitle" data-end-title>Run ended.</h2>
                        <p class="gs-end__sub" data-end-sub>One more go?</p>

                        <div class="gs-end__score">
                            <span>Final score</span>
                            <strong data-final-score>0</strong>
                            <span class="gs-end__record" data-record-tag hidden>New personal best</span>
                        </div>

                        <div class="gs-end__stats">
                            <div><span>Best</span><strong data-final-best>—</strong></div>
                            <div><span>Reached</span><strong data-final-level>01 / 03</strong></div>
                            <div><span data-final-extra-label>Collected</span><strong data-final-extra>—</strong></div>
                        </div>

                        <div class="gs-modal__actions">
                            <button class="gs-btn gs-btn--primary" type="button" data-again>Play Again ${icons.restart}</button>
                            <button class="gs-btn gs-btn--ghost" type="button" data-share>${icons.share} Share Score</button>
                            <a class="gs-btn gs-btn--ghost" href="../../explore.html">Back to Arcade</a>
                        </div>

                        <div class="gs-share" data-share-fallback hidden>
                            <label for="gsShareText">Your score message</label>
                            <textarea id="gsShareText" data-share-text readonly rows="3"></textarea>
                            <p class="gs-share__feedback" data-share-feedback aria-live="polite">Select the message above and copy it.</p>
                        </div>

                        <p class="gs-modal__hint">Your best is saved in this browser · No account needed</p>
                    </div>
                </section>

                <div class="gs-touch" data-touch aria-label="Touch controls"></div>
            </main>`;

        const app = root.querySelector('.gs-app');
        const canvas = root.querySelector('#gsCanvas');
        const startScreen = root.querySelector('#gsStart');
        const pauseScreen = root.querySelector('#gsPause');
        const endScreen = root.querySelector('#gsEnd');
        const pauseButton = root.querySelector('[data-pause]');
        const startButton = root.querySelector('[data-start-btn]');
        const muteButton = root.querySelector('[data-mute]');
        const shareFallback = root.querySelector('[data-share-fallback]');
        const shareText = root.querySelector('[data-share-text]');
        const shareFeedback = root.querySelector('[data-share-feedback]');
        const banner = root.querySelector('[data-banner]');
        const eventLine = root.querySelector('[data-event]');
        const touchHost = root.querySelector('[data-touch]');

        const hud = {
            score: root.querySelector('[data-hud-score]'),
            time: root.querySelector('[data-hud-time]'),
            level: root.querySelector('[data-hud-level]'),
            extra: root.querySelector('[data-hud-extra]'),
            best: root.querySelector('[data-hud-best]')
        };

        let state = 'boot';
        let paused = false;
        let finalScore = 0;
        let bestValue = best;
        let recorded = false;
        let bannerTimer = 0;
        let eventTimer = 0;
        let runHandlers = [];
        let pauseHandlers = [];
        let resumeHandlers = [];

        const setState = (next) => {
            state = next;
            app.dataset.state = next;
            paused = next === 'paused';
            pauseButton.disabled = !(next === 'playing' || next === 'paused');
        };

        const setText = (element, value) => {
            if (element) element.textContent = String(value ?? '');
        };

        const showScreen = (screen, focusTarget) => {
            [startScreen, pauseScreen, endScreen].forEach((item) => {
                if (!item) return;
                const open = item === screen;
                item.classList.toggle('is-open', open);
                item.setAttribute('aria-hidden', String(!open));
                if (open) item.removeAttribute('inert');
                else item.setAttribute('inert', '');
            });
            if (screen && focusTarget) window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 120);
        };

        const hideScreens = () => {
            [startScreen, pauseScreen, endScreen].forEach((item) => {
                if (!item) return;
                item.classList.remove('is-open');
                item.setAttribute('aria-hidden', 'true');
                item.setAttribute('inert', '');
            });
        };

        const syncBest = (value) => {
            bestValue = value;
            const hudText = value === null || value === undefined ? '—' : game.formatBest(value, settings.bestFormat);
            const startText = formattedBest(value, settings.bestFormat);
            setText(hud.best, hudText);
            setText(root.querySelector('[data-start-best]'), startText);
            setText(root.querySelector('[data-final-best]'), hudText);
        };

        const record = () => {
            if (recorded) return;
            recorded = true;
            recordPlay(settings.id);
        };

        const begin = (focusCanvas = true) => {
            record();
            window.ArcadeAudio?.unlock?.();
            hideScreens();
            setState('playing');
            shareFallback.hidden = true;
            if (focusCanvas && canvas) canvas.focus({ preventScroll: true });
            runHandlers.forEach((handler) => handler());
        };

        const pause = () => {
            if (state !== 'playing') return;
            setState('paused');
            showScreen(pauseScreen, root.querySelector('[data-resume]'));
            pauseHandlers.forEach((handler) => handler());
        };

        const resume = () => {
            if (state !== 'paused') return;
            hideScreens();
            setState('playing');
            if (canvas) canvas.focus({ preventScroll: true });
            resumeHandlers.forEach((handler) => handler());
        };

        const restart = () => {
            recorded = false;
            begin(true);
        };

        const bannerShow = (payload, duration = 1700) => {
            const kicker = typeof payload === 'string' ? '' : payload.kicker;
            const title = typeof payload === 'string' ? payload : payload.title;
            const sub = typeof payload === 'string' ? '' : payload.sub;
            if (kicker) setText(root.querySelector('[data-banner-kicker]'), kicker);
            setText(root.querySelector('[data-banner-title]'), title);
            setText(root.querySelector('[data-banner-sub]'), sub || '');
            window.clearTimeout(bannerTimer);
            banner.classList.add('is-visible');
            banner.setAttribute('aria-hidden', 'false');
            if (duration > 0) {
                bannerTimer = window.setTimeout(() => {
                    banner.classList.remove('is-visible');
                    banner.setAttribute('aria-hidden', 'true');
                }, duration);
            }
        };

        const bannerHide = () => {
            window.clearTimeout(bannerTimer);
            banner.classList.remove('is-visible');
            banner.setAttribute('aria-hidden', 'true');
        };

        const event = (message) => {
            if (!message) return;
            setText(eventLine, message);
            window.clearTimeout(eventTimer);
            eventLine.classList.remove('is-visible');
            // Restart the CSS animation.
            void eventLine.offsetWidth;
            eventLine.classList.add('is-visible');
            eventTimer = window.setTimeout(() => eventLine.classList.remove('is-visible'), 1200);
        };

        const gameLink = () => {
            try {
                const url = new URL(window.location.href);
                url.hash = '';
                url.search = '';
                return url.href;
            } catch (error) {
                return window.location.href.split('#')[0].split('?')[0];
            }
        };

        const shareMessage = () => `I scored ${scoreText(finalScore)} in ${settings.title}! Can you beat me? ${gameLink()}`;

        const fallbackCopy = (message) => {
            shareText.value = message;
            shareFallback.hidden = false;
            shareText.focus({ preventScroll: true });
            shareText.select();
            let copied = false;
            try {
                copied = document.execCommand && document.execCommand('copy');
            } catch (error) {
                copied = false;
            }
            setText(shareFeedback, copied
                ? 'Message copied. You can paste it anywhere — it is also shown above.'
                : 'Clipboard blocked. The full message is shown above and selected — copy it manually.');
            if (typeof shareFallback.scrollIntoView === 'function') {
                shareFallback.scrollIntoView({ block: 'nearest' });
            }
            if (copied) event('Score copied to clipboard');
        };

        const share = async () => {
            const message = shareMessage();
            window.ArcadeAudio?.click?.();
            try {
                if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                    await navigator.clipboard.writeText(message);
                    shareFallback.hidden = true;
                    event('Score copied to clipboard');
                    return;
                }
            } catch (error) {
                /* Fall through to the selectable message. */
            }
            fallbackCopy(message);
        };

        const finish = (payload = {}) => {
            finalScore = number(payload.score);
            const result = game.writeBest(settings.bestKey, finalScore, settings.bestMode);
            bestValue = result.best ?? bestValue;
            const isRecord = result.isRecord;
            if (settings.timeKey && Number(payload.time) > 0) {
                game.writeBest(settings.timeKey, Number(payload.time), 'min');
            }
            hideScreens();
            setState('ended');
            setText(root.querySelector('[data-end-kicker]'), payload.kicker || 'Run complete');
            setText(root.querySelector('[data-end-title]'), payload.title || 'Run ended.');
            setText(root.querySelector('[data-end-sub]'), payload.sub || 'One more go?');
            setText(root.querySelector('[data-final-score]'), scoreText(finalScore));
            syncBest(bestValue);
            setText(root.querySelector('[data-final-level]'), payload.level || '01 / 03');
            const extraLabel = payload.extraLabel || settings.extraLabel || 'Collected';
            setText(root.querySelector('[data-final-extra-label]'), extraLabel);
            setText(root.querySelector('[data-final-extra]'), payload.extra || '—');
            const recordTag = root.querySelector('[data-record-tag]');
            if (recordTag) recordTag.hidden = !isRecord;
            shareFallback.hidden = true;
            setText(shareFeedback, 'Select the message above and copy it.');
            showScreen(endScreen, root.querySelector('[data-again]'));
            syncMute();
        };

        const syncMute = () => {
            const muted = Boolean(window.ArcadeAudio?.isMuted?.());
            muteButton.classList.toggle('is-muted', muted);
            muteButton.setAttribute('aria-pressed', String(muted));
            muteButton.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
            muteButton.title = muted ? 'Unmute sound' : 'Mute sound';
        };

        const api = {
            root: app,
            canvas,
            touchHost,
            config: settings,
            state: () => state,
            isPaused: () => state === 'paused',
            isRunning: () => state === 'playing',
            onRun: (handler) => { if (typeof handler === 'function') runHandlers.push(handler); },
            onPause: (handler) => { if (typeof handler === 'function') pauseHandlers.push(handler); },
            onResume: (handler) => { if (typeof handler === 'function') resumeHandlers.push(handler); },
            start: begin,
            pause,
            resume,
            restart,
            finish,
            banner: bannerShow,
            hideBanner: bannerHide,
            event,
            toast: event,
            share,
            hud: {
                score: (value) => setText(hud.score, scoreText(value)),
                time: (value) => setText(hud.time, value),
                level: (value) => setText(hud.level, value),
                extra: (value) => setText(hud.extra, value),
                best: (value) => syncBest(value === undefined ? bestValue : value)
            },
            setBest: (value) => syncBest(value),
            showStart: () => { setState('boot'); showScreen(startScreen); },
            hideStart: hideScreens,
            finalScore: () => finalScore,
            best: () => bestValue,
            syncMute,
            ready: () => {
                if (!startButton) return;
                startButton.disabled = false;
                startButton.innerHTML = `Play ${icons.arrow}`;
            }
        };

        /* Events ---------------------------------------------------------- */

        root.querySelector('[data-start-btn]').addEventListener('click', () => begin());
        pauseButton.addEventListener('click', () => {
            if (state === 'paused') resume();
            else pause();
        });
        root.querySelector('[data-resume]').addEventListener('click', resume);
        root.querySelector('[data-restart]').addEventListener('click', restart);
        root.querySelector('[data-again]').addEventListener('click', restart);
        root.querySelector('[data-share]').addEventListener('click', share);
        muteButton.addEventListener('click', () => {
            if (!window.ArcadeAudio) return;
            window.ArcadeAudio.toggleMuted();
            syncMute();
            window.ArcadeAudio.click?.();
        });

        document.addEventListener('keydown', (event) => {
            if (event.defaultPrevented) return;
            if (event.key === 'Tab') {
                const dialog = [pauseScreen, endScreen].find((screen) => screen.classList.contains('is-open'));
                if (dialog) {
                    const focusable = Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled])'))
                        .filter((element) => element.getClientRects().length > 0);
                    if (!focusable.length) {
                        event.preventDefault();
                        return;
                    }
                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];
                    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
                        event.preventDefault();
                        first.focus();
                    }
                    return;
                }
            }
            const target = event.target;
            if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.tagName === 'SELECT')) return;
            const key = event.key || '';
            const code = event.code || '';
            if ((key.toLowerCase() === 'p' || key === 'Escape' || code === 'KeyP' || code === 'Escape')) {
                if (state === 'playing') {
                    event.preventDefault();
                    pause();
                } else if (state === 'paused') {
                    event.preventDefault();
                    resume();
                }
            }
            if ((key.toLowerCase() === 'm' || code === 'KeyM') && (state === 'playing' || state === 'paused')) {
                event.preventDefault();
                muteButton.click();
            }
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && state === 'playing') pause();
        });

        window.addEventListener('blur', () => {
            if (state === 'playing') pause();
        });

        document.addEventListener('pointerdown', () => window.ArcadeAudio?.unlock?.(), { once: true });

        syncBest(best);
        syncMute();
        setState('boot');
        startScreen.classList.add('is-open');
        startScreen.removeAttribute('inert');
        window.ArcadeShell = api;
        return api;
    };

    window.ArcadeShell = window.ArcadeShell || { mount };
    window.createGameShell = mount;
})();
