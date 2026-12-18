/* ==========================================================================
   Arcade Games Portal — shared game landing page
   Renders one consistent, accessible cabinet page from games.js,
   landing-data.js and the existing thumbnail artwork.
   ========================================================================== */

(() => {
    'use strict';

    const body = document.body;
    const root = document.getElementById('landingRoot');
    if (!root) return;

    const games = Array.isArray(window.ARCADE_GAMES) ? window.ARCADE_GAMES : [];
    const categoryIndex = Array.isArray(window.ARCADE_CATEGORIES) ? window.ARCADE_CATEGORIES : [];
    const landingData = window.ARCADE_LANDING || {};
    const gameId = body.getAttribute('data-game');
    const game = games.find((item) => item.id === gameId);
    const data = landingData[gameId];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const storage = window.ArcadeGame?.storage;
    const themeIsLight = document.documentElement.getAttribute('data-theme') === 'light';
    const themeToggleLabel = themeIsLight ? 'Switch to dark theme' : 'Switch to light theme';

    const escapeHtml = (value) => String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

    const categoriesFor = (item) => {
        if (Array.isArray(item.categories) && item.categories.length) return item.categories;
        return item.category ? [item.category] : [];
    };

    const thumbAlt = (item) => item.thumbAlt || `${item.title} gameplay preview`;
    const MAX_PLAYS = 999999;

    const thumbFor = (item, { eager = false, width = 800, height = 500 } = {}) => `
        <img src="../../${escapeHtml(item.thumb)}" alt="${escapeHtml(thumbAlt(item))}" width="${width}" height="${height}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

    const readBest = (stat) => {
        if (!stat || !Array.isArray(stat.keys) || !storage) return null;
        const values = stat.keys
            .map((key) => Number(storage.get(key)))
            .filter((value) => Number.isFinite(value) && value > 0);
        if (!values.length) return null;
        return stat.mode === 'min' ? Math.min(...values) : Math.max(...values);
    };

    const formatBest = (value, format) => {
        if (value === null || value === undefined) return 'No record yet';
        if (window.ArcadeGame?.formatBest) return window.ArcadeGame.formatBest(value, format);
        return String(value);
    };

    const difficultyBars = (level) => {
        const safe = Math.max(1, Math.min(3, Number(level) || 1));
        return `<span class="lp-difficulty" role="img" aria-label="Difficulty: ${escapeHtml(game.difficultyLabel || 'Unknown')}">
            ${[1, 2, 3].map((step) => `<span class="lp-difficulty__bar${step <= safe ? ' is-on' : ''}"></span>`).join('')}
        </span>`;
    };

    const notFound = () => {
        root.innerHTML = `
            <a class="lp-skip" href="#main">Skip to content</a>
            <main class="lp-missing" id="main">
                <p class="lp-eyebrow">Cabinet not found</p>
                <h1>That game is not in the arcade.</h1>
                <p>The link may be out of date. The full collection is one click away.</p>
                <a class="lp-play" href="../../explore.html">Back to all games</a>
            </main>`;
        body.classList.add('lp-body');
    };

    if (!game || !data) {
        notFound();
        return;
    }

    const total = games.filter((item) => item.available !== false).length;
    const cabinetNumber = String(games.filter((item) => item.available !== false).findIndex((item) => item.id === game.id) + 1).padStart(2, '0');
    const playHref = `../../${game.playUrl || `Games/${game.id}/game.html`}`;
    const hubHref = '../../explore.html';
    const gameCategories = categoriesFor(game);
    const stat = game.stat || null;
    const bestValue = stat ? readBest(stat) : null;
    const bestText = stat ? formatBest(bestValue, stat.format) : '—';
    const bestLabel = stat?.label || 'Personal best';
    const relatedGames = games
        .filter((item) => item.id !== game.id && item.available !== false)
        .sort((first, second) => {
            const shared = (item) => categoriesFor(item).filter((name) => gameCategories.includes(name)).length;
            return shared(second) - shared(first) || first.title.localeCompare(second.title);
        })
        .slice(0, 3);

    const themeToggle = `
        <button class="g-theme" type="button" data-theme-toggle aria-label="${themeToggleLabel}" title="${themeToggleLabel}">
            <span class="g-theme__track" aria-hidden="true">
                <span class="g-theme__thumb"></span>
                <svg class="g-theme__icon g-theme__icon--sun" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                <svg class="g-theme__icon g-theme__icon--moon" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M20 14.2A8.1 8.1 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
            </span>
        </button>`;

    const header = `
        <header class="g-nav lp-nav">
            <a class="g-brand g-brand--lp" href="../../index.html" aria-label="Arcade Games Portal — home">
                <img class="g-brand__mark g-brand__mark--img" src="../../assets/brand/logo-mark.svg" alt="" width="38" height="38">
                <span class="g-brand__text">
                    <span class="g-brand__name">Arcade</span>
                    <span class="g-brand__sub">Games Portal</span>
                </span>
            </a>
            <nav class="lp-crumb" aria-label="Breadcrumb">
                <a href="../../index.html">Arcade</a>
                <span aria-hidden="true">/</span>
                <a href="${hubHref}">All games</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">${escapeHtml(game.title)}</span>
            </nav>
            <div class="g-nav__right">
                <span class="g-nav__cat">${escapeHtml(game.category)}</span>
                ${themeToggle}
                <a class="g-back" href="${hubHref}" aria-label="Back to all games">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    <span>All games</span>
                </a>
            </div>
        </header>`;

    const hero = `
        <section class="lp-hero" aria-labelledby="lpTitle">
            <div class="lp-hero__motif" aria-hidden="true"></div>
            <div class="lp-hero__grid">
                <div class="lp-hero__copy">
                    <p class="lp-kicker">
                        <span class="lp-badge">${escapeHtml(game.category)}</span>
                        <span class="lp-cabinet">Cabinet ${cabinetNumber} / ${String(total).padStart(2, '0')}</span>
                    </p>
                    <span class="lp-wordmark">
                        <img src="../../${escapeHtml(game.logo || `assets/games/${game.id}/logo.svg`)}" alt="" width="170" height="42">
                    </span>
                    <p class="lp-overline">${escapeHtml(data.overline)}</p>
                    <h1 class="lp-title" id="lpTitle">${escapeHtml(game.title)}</h1>
                    <p class="lp-tagline">${escapeHtml(data.tagline)}</p>
                    <p class="lp-intro">${escapeHtml(data.intro)}</p>

                    <div class="lp-actions">
                        <a class="lp-play" href="${playHref}" data-lp-play>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.53.85l10.7-6.8a1 1 0 0 0 0-1.7L9.53 4.35A1 1 0 0 0 8 5.2Z" fill="currentColor"/></svg>
                            Play ${escapeHtml(game.title)}
                            <span aria-hidden="true">→</span>
                        </a>
                        <a class="lp-quiet" href="#how-to-play">
                            How to play
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        </a>
                    </div>

                    <dl class="lp-facts">
                        <div>
                            <dt>Players</dt>
                            <dd>${escapeHtml(game.players || '1 player')}</dd>
                        </div>
                        <div>
                            <dt>Controls</dt>
                            <dd>${escapeHtml(game.controls || 'Keyboard')}</dd>
                        </div>
                        <div>
                            <dt>Difficulty</dt>
                            <dd>${difficultyBars(game.difficulty)} ${escapeHtml(game.difficultyLabel || '')}</dd>
                        </div>
                        <div>
                            <dt>${escapeHtml(bestLabel)}</dt>
                            <dd data-lp-best>${escapeHtml(bestText)}</dd>
                        </div>
                    </dl>
                </div>

                <figure class="lp-art" data-lp-tilt>
                    <span class="lp-art__aura" aria-hidden="true"></span>
                    <div class="lp-art__frame">
                        <div class="lp-art__bar">
                            <span class="lp-live"><i aria-hidden="true"></i> Cabinet online</span>
                            <span>${escapeHtml(data.artCaption || 'Preview 01')}</span>
                        </div>
                        <div class="lp-art__screen">${thumbFor(game, { eager: true })}</div>
                        <div class="lp-art__foot">
                            <span>${escapeHtml(data.artNote || game.controls || '')}</span>
                            <span>${escapeHtml(game.category)}</span>
                        </div>
                    </div>
                    <figcaption class="lp-float lp-float--one">
                        <small>Format</small>
                        <strong>${escapeHtml(data.floaters?.[0] || game.players || '1 player')}</strong>
                    </figcaption>
                    <figcaption class="lp-float lp-float--two">
                        <small>${escapeHtml(data.floaters?.[1] || game.difficultyLabel || 'Ready')}</small>
                        <strong>Ready to play</strong>
                    </figcaption>
                    <span class="lp-art__stamp" aria-hidden="true">${cabinetNumber}</span>
                </figure>
            </div>
        </section>`;

    const about = `
        <section class="lp-section lp-about" id="about-game" aria-labelledby="lpAboutTitle">
            <div class="lp-section__head lp-reveal">
                <p class="lp-eyebrow">About the game</p>
                <h2 id="lpAboutTitle">${escapeHtml(data.overline)}</h2>
            </div>
            <div class="lp-about__grid">
                <div class="lp-about__copy lp-reveal">
                    ${data.about.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
                </div>
                <aside class="lp-objective lp-reveal">
                    <p class="lp-eyebrow">Objective</p>
                    <p>${escapeHtml(data.objective)}</p>
                    <span class="lp-objective__tag">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a4 4 0 0 0 4 4M17 6h3v1a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        ${escapeHtml(bestLabel)} · ${escapeHtml(bestText)}
                    </span>
                </aside>
            </div>
        </section>`;

    const howToPlay = `
        <section class="lp-section lp-how" id="how-to-play" aria-labelledby="lpHowTitle">
            <div class="lp-section__head lp-reveal">
                <p class="lp-eyebrow">How to play</p>
                <h2 id="lpHowTitle">Four steps to a better run.</h2>
                <p class="lp-section__note">Everything you need before the first move. No manual, no tutorial screen.</p>
            </div>

            <div class="lp-how__grid">
                <ol class="lp-steps">
                    ${data.steps.map((step, index) => `
                        <li class="lp-step lp-reveal">
                            <span class="lp-step__num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                            <p>${escapeHtml(step)}</p>
                        </li>`).join('')}
                </ol>

                <aside class="lp-controls lp-reveal" aria-labelledby="lpControlsTitle">
                    <div class="lp-controls__head">
                        <h3 id="lpControlsTitle">Controls</h3>
                        <span>${escapeHtml(game.players || '1 player')}</span>
                    </div>
                    <div class="lp-controls__list">
                        ${data.controls.map((row) => `
                            <div class="lp-control-row">
                                <span>${escapeHtml(row.label)}</span>
                                <span class="lp-keys">${row.keys.map((key) => `<kbd>${escapeHtml(key)}</kbd>`).join('')}</span>
                            </div>`).join('')}
                    </div>
                    <p class="lp-controls__note">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 12h8M12 8v8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
                        Touch controls are built in. On a phone, use the on-screen buttons or tap the board directly.
                    </p>
                </aside>
            </div>

            <div class="lp-tips lp-reveal">
                <div class="lp-tips__head">
                    <p class="lp-eyebrow">Tips from the arcade</p>
                    <h3>Play better, not longer.</h3>
                </div>
                <ul>
                    ${data.tips.map((tip) => `
                        <li>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.5 4.6 2.4 6.5 7 7-4.6.5-6.5 2.4-7 7-.5-4.6-2.4-6.5-7-7 4.6-.5 6.5-2.4 7-7Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
                            <span>${escapeHtml(tip)}</span>
                        </li>`).join('')}
                </ul>
            </div>
        </section>`;

    const bestBand = stat ? `
        <section class="lp-best lp-reveal" aria-labelledby="lpBestTitle">
            <div>
                <p class="lp-eyebrow">Local record</p>
                <h2 id="lpBestTitle">Your best is waiting.</h2>
                <p>${escapeHtml(bestValue === null ? 'No score saved yet. The first one is always the easiest to beat.' : `Your current ${bestLabel.toLowerCase()} is saved on this device. Beat it and the arcade remembers.`)}</p>
            </div>
            <div class="lp-best__score">
                <span>${escapeHtml(bestLabel)}</span>
                <strong data-lp-best-band>${escapeHtml(bestText)}</strong>
                <small>Stored locally</small>
            </div>
            <a class="lp-play" href="${playHref}" data-lp-play>
                Play ${escapeHtml(game.title)}
                <span aria-hidden="true">→</span>
            </a>
        </section>` : '';

    const more = `
        <section class="lp-section lp-more" aria-labelledby="lpMoreTitle">
            <div class="lp-section__head lp-reveal">
                <p class="lp-eyebrow">More from the arcade</p>
                <h2 id="lpMoreTitle">One more cabinet.</h2>
            </div>
            <div class="lp-more__grid">
                ${relatedGames.map((item) => `
                    <a class="lp-mini lp-reveal" href="../../${escapeHtml(item.url)}">
                        <span class="lp-mini__art" aria-hidden="true">${thumbFor(item, { width: 320, height: 200 })}</span>
                        <span class="lp-mini__body">
                            <small>${escapeHtml(item.category)}</small>
                            <strong>${escapeHtml(item.title)}</strong>
                            <span>${escapeHtml(item.description)}</span>
                        </span>
                        <span class="lp-mini__arrow" aria-hidden="true">→</span>
                    </a>`).join('')}
            </div>
        </section>`;

    const footer = `
        <footer class="g-foot lp-foot">
            <span>Arcade Games Portal · ${escapeHtml(game.title)}</span>
            <nav aria-label="Cabinet footer">
                <a href="../../index.html">Home</a>
                <a href="../../explore.html">Explore Games</a>
                <a href="../../updates.html">Updates</a>
                <a href="../../about.html">About</a>
                <a href="#lpTop">Back to top</a>
            </nav>
        </footer>`;

    const mobileBar = `
        <div class="lp-mobilebar" aria-label="Quick game actions">
            <a class="lp-mobilebar__play" href="${playHref}" data-lp-play>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.53.85l10.7-6.8a1 1 0 0 0 0-1.7L9.53 4.35A1 1 0 0 0 8 5.2Z" fill="currentColor"/></svg>
                Play now
            </a>
            <a class="lp-mobilebar__ghost" href="#how-to-play">Controls</a>
        </div>`;

    body.classList.add('lp-body');
    document.title = `${game.title} — Play, Controls & Overview | Arcade Games Portal`;

    root.innerHTML = `
        <a class="lp-skip" href="#main">Skip to content</a>
        <div class="lp-page" id="lpTop">
            ${header}
            <main class="lp-main" id="main">
                ${hero}
                ${about}
                ${howToPlay}
                ${bestBand}
                ${more}
            </main>
            ${footer}
        </div>
        ${mobileBar}`;

    /* ---------------------------------------------------------------------
       Local play count — only known game ids, whole numbers, clamped.
       --------------------------------------------------------------------- */

    const recordPlay = () => {
        if (!storage) return;
        const clean = {};
        try {
            const parsed = JSON.parse(storage.get('arcade-play-stats', '{}'));
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                games.forEach((item) => {
                    if (!Object.prototype.hasOwnProperty.call(parsed, item.id)) return;
                    const value = Math.floor(Number(parsed[item.id]));
                    if (Number.isFinite(value) && value > 0) clean[item.id] = Math.min(MAX_PLAYS, value);
                });
            }
        } catch (error) {
            /* Start from a clean tally if the stored value is unreadable. */
        }
        clean[game.id] = Math.min(MAX_PLAYS, (clean[game.id] || 0) + 1);
        storage.set('arcade-play-stats', JSON.stringify(clean));
    };

    document.addEventListener('click', (event) => {
        if (event.target.closest('[data-lp-play]')) recordPlay();
    });

    /* ---------------------------------------------------------------------
       Artwork tilt, reveals and prefetching
       --------------------------------------------------------------------- */

    const tilt = root.querySelector('[data-lp-tilt]');
    if (tilt && !reduceMotion.matches && window.matchMedia('(hover: hover)').matches) {
        let frame = 0;
        tilt.addEventListener('pointermove', (event) => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
                const rect = tilt.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - .5;
                const y = (event.clientY - rect.top) / rect.height - .5;
                tilt.style.setProperty('--tilt-y', `${(-x * 7).toFixed(2)}deg`);
                tilt.style.setProperty('--tilt-x', `${(y * 5).toFixed(2)}deg`);
                frame = 0;
            });
        });
        tilt.addEventListener('pointerleave', () => {
            if (frame) window.cancelAnimationFrame(frame);
            frame = 0;
            tilt.style.setProperty('--tilt-y', '0deg');
            tilt.style.setProperty('--tilt-x', '0deg');
        });
    }

    const reveals = Array.from(root.querySelectorAll('.lp-reveal'));
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
        reveals.forEach((element) => element.classList.add('is-in'));
    } else {
        reveals.forEach((element) => element.classList.add('is-pending'));
        const observer = new IntersectionObserver((entries, instance) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                entry.target.classList.remove('is-pending');
                instance.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: .08 });
        reveals.forEach((element) => observer.observe(element));
        window.setTimeout(() => {
            reveals.forEach((element) => {
                element.classList.add('is-in');
                element.classList.remove('is-pending');
            });
        }, 2600);
    }

    const prefetchPlay = () => {
        if (!playHref) return;
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = playHref;
        document.head.appendChild(link);
    };

    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(prefetchPlay, { timeout: 1800 });
    } else {
        window.setTimeout(prefetchPlay, 1200);
    }
})();
