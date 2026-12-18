/* ==========================================================================
   Arcade Games Portal — shared platform shell
   Navigation, theme, play counts, game cards and small formatting helpers.
   Every page includes this file; page-specific rendering lives in pages.js.
   ========================================================================== */

(() => {
    'use strict';

    const THEME_KEY = 'arcade-theme';
    const PLAYS_KEY = 'arcade-play-stats';
    const MAX_PLAYS = 999999;

    const root = document.documentElement;
    const games = (Array.isArray(window.ARCADE_GAMES) ? window.ARCADE_GAMES : [])
        .filter((game) => game && game.available !== false);
    const categories = Array.isArray(window.ARCADE_CATEGORIES) ? window.ARCADE_CATEGORIES : [];
    const gameByIdMap = new Map(games.map((game) => [game.id, game]));
    const categoryByName = new Map(categories.map((category) => [category.name, category]));

    const icons = {
        sun: '<svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        moon: '<svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
        menu: '<span class="menu-button__lines" aria-hidden="true"><i></i><i></i><i></i></span>',
        arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        play: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" stroke="currentColor" stroke-width="1.8"/><path d="m15.8 15.8 4.4 4.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        grid: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.7"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.7"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.7"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" stroke-width="1.7"/></svg>',
        list: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
        clock: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.4" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        spark: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
        runner: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 4.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4ZM11 9l-3.5 3.2M11 9l3 2 2.5-1M11 9l-1 5-4 3M13.5 11l.5 4 3.5 2.5M10 14l3 1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        steps: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19h5v-4h5v-4h5V6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="8" r="2" stroke="currentColor" stroke-width="1.6"/></svg>',
        maze: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4h16v16H4Z" stroke="currentColor" stroke-width="1.6"/><path d="M8 4v7h5V7h4M8 15h4v5M16 11v9M4 15h4M12 11v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
        orbit: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7"/><ellipse cx="12" cy="12" rx="9" ry="4.4" transform="rotate(-28 12 12)" stroke="currentColor" stroke-width="1.5"/><circle cx="19" cy="7" r="1.3" fill="currentColor"/></svg>',
        gravity: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v9M8 9l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 17.5h16M4 21h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        trophy: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 4h8v4a4 4 0 0 1-8 0ZM8 6H5v1.5A3.5 3.5 0 0 0 8.5 11M16 6h3v1.5A3.5 3.5 0 0 1 15.5 11M12 12v5M9 20h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        gamepad: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 8h9a4.5 4.5 0 0 1 4.3 5.8l-.6 2.2a2.6 2.6 0 0 1-4.3 1.2L14.4 16H9.6l-1.5 1.2a2.6 2.6 0 0 1-4.3-1.2l-.6-2.2A4.5 4.5 0 0 1 7.5 8Z" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 11v3M6 12.5h3M16.5 11.5h.01M18.5 13.5h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        shield: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 5 5.8v5.4c0 4.3 2.7 7.6 7 9.8 4.3-2.2 7-5.5 7-9.8V5.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.2-4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        layers: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m3 13 9 5 9-5M3 17.5l9 5 9-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/></svg>',
        bolt: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
        mail: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="m4.5 8 7.5 5.4L19.5 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        globe: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.6" stroke="currentColor" stroke-width="1.7"/><path d="M3.4 12h17.2M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z" stroke="currentColor" stroke-width="1.5"/></svg>',
        external: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5h10v10M19 5l-8.5 8.5M7 7H5v12h12v-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    const navItems = [
        { page: 'home', label: 'Home', href: 'index.html' },
        { page: 'explore', label: 'Explore Games', href: 'explore.html' },
        { page: 'categories', label: 'Categories', href: 'categories.html' },
        { page: 'updates', label: 'Updates', href: 'updates.html' },
        { page: 'about', label: 'About', href: 'about.html' }
    ];

    const currentPage = document.body.dataset.page || '';
    /* The 404 page can be served from any URL depth, so its chrome uses root-absolute links. */
    const rootPath = currentPage === 'not-found' ? '/' : '';

    /* Storage ------------------------------------------------------------- */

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

    const readJSON = (key, fallback) => {
        try {
            const raw = storage.get(key);
            const parsed = raw ? JSON.parse(raw) : fallback;
            return parsed === null || parsed === undefined ? fallback : parsed;
        } catch (error) {
            return fallback;
        }
    };

    /**
     * Play counts live in localStorage. Only known game ids are read back and
     * every value is clamped to a whole number so tampered or legacy data can
     * never leak into the interface.
     */
    const readPlays = () => {
        const saved = readJSON(PLAYS_KEY, {});
        const clean = Object.create(null);
        if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return clean;
        gameByIdMap.forEach((game, id) => {
            if (!Object.prototype.hasOwnProperty.call(saved, id)) return;
            const value = Math.floor(Number(saved[id]));
            if (Number.isFinite(value) && value > 0) clean[id] = Math.min(MAX_PLAYS, value);
        });
        return clean;
    };

    const playCount = (id) => {
        if (!gameByIdMap.has(id)) return 0;
        return Number(readPlays()[id]) || 0;
    };

    const recordPlay = (id) => {
        if (!gameByIdMap.has(id)) return;
        const plays = readPlays();
        plays[id] = Math.min(MAX_PLAYS, (Number(plays[id]) || 0) + 1);
        storage.set(PLAYS_KEY, JSON.stringify(plays));
        document.dispatchEvent(new CustomEvent('arcade:plays', { detail: { id } }));
    };

    /* Theme --------------------------------------------------------------- */

    const currentTheme = () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const syncThemeControls = () => {
        const isDark = currentTheme() === 'dark';
        const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
        document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
            button.setAttribute('aria-label', label);
            button.setAttribute('title', label);
        });
        if (themeMeta) themeMeta.setAttribute('content', isDark ? '#070b12' : '#f3eee4');
    };

    const setTheme = (theme, persist = false) => {
        const next = theme === 'light' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        if (persist) storage.set(THEME_KEY, next);
        syncThemeControls();
    };

    const toggleTheme = () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);

    const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
    const onSystemTheme = (event) => {
        if (!storage.get(THEME_KEY)) setTheme(event.matches ? 'light' : 'dark');
    };
    if (typeof systemTheme.addEventListener === 'function') {
        systemTheme.addEventListener('change', onSystemTheme);
    }

    /* Formatting ---------------------------------------------------------- */

    const escapeHtml = (value) => String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

    const formatNumber = (value) => Math.round(Number(value) || 0).toLocaleString('en-US');

    const formatTime = (seconds) => {
        const whole = Math.max(0, Math.round(Number(seconds) || 0));
        const minutes = Math.floor(whole / 60);
        return minutes > 0 ? `${minutes}:${String(whole % 60).padStart(2, '0')}` : `${whole}s`;
    };

    const formatDate = (iso) => {
        const date = new Date(`${iso}T12:00:00Z`);
        if (Number.isNaN(date.getTime())) return String(iso || '');
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    };

    const formatBest = (value, format = 'score') => {
        if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
        if (format === 'time') return formatTime(value);
        return formatNumber(value);
    };

    const readStat = (stat) => {
        if (!stat || !Array.isArray(stat.keys)) return null;
        const values = stat.keys
            .map((key) => Number(storage.get(key)))
            .filter((value) => Number.isFinite(value) && value > 0);
        if (!values.length) return null;
        return stat.mode === 'min' ? Math.min(...values) : Math.max(...values);
    };

    const bestValue = (game) => readStat(game?.stat);
    const bestText = (game) => {
        const value = bestValue(game);
        return value === null ? 'No record yet' : formatBest(value, game.stat.format);
    };
    const timeText = (game) => {
        const value = readStat(game?.timeStat);
        return value === null ? '—' : formatBest(value, game.timeStat.format);
    };

    /* Cards + rows -------------------------------------------------------- */

    const thumbSrc = (game, prefix = '') => `${prefix}${game?.thumb || ''}`;

    const categorySlug = (name) => categoryByName.get(name)?.slug || String(name || '').toLowerCase().replaceAll(/[^a-z0-9]+/g, '-');

    const difficultyBars = (game) => {
        const level = Math.max(1, Math.min(3, Number(game.difficulty) || 1));
        return `<span class="difficulty" role="img" aria-label="Difficulty: ${escapeHtml(game.difficultyLabel)}">${[1, 2, 3].map((step) => `<i class="${step <= level ? 'is-on' : ''}"></i>`).join('')}</span>`;
    };

    const accentStyle = (game) => `--accent:${escapeHtml(game.accent)};--accent-2:${escapeHtml(game.accent2 || game.accent)}`;

    const card = (game, { eager = false, level = 3 } = {}) => {
        const tag = `h${Math.max(2, Math.min(4, level))}`;
        const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
        return `
            <article class="game-card" data-game-card="${escapeHtml(game.id)}" style="${accentStyle(game)}">
                <a class="game-card__art" href="${escapeHtml(game.url)}" aria-label="Open the ${escapeHtml(game.title)} overview" tabindex="-1">
                    <img src="${escapeHtml(game.thumb)}" alt="${escapeHtml(game.thumbAlt)}" width="800" height="500" ${loading} decoding="async">
                    <span class="game-card__badges">
                        <span class="game-card__badge game-card__badge--accent">3D</span>
                        <span class="game-card__badge">${escapeHtml(game.category)}</span>
                    </span>
                </a>
                <div class="game-card__body">
                    <p class="game-card__meta">
                        <span>${escapeHtml(game.category)}</span>
                        <span class="game-card__diff">${difficultyBars(game)} ${escapeHtml(game.difficultyLabel)}</span>
                    </p>
                    <${tag} class="game-card__title"><a href="${escapeHtml(game.url)}">${escapeHtml(game.title)}</a></${tag}>
                    <p class="game-card__desc">${escapeHtml(game.description)}</p>
                    <div class="game-card__foot">
                        <span class="game-card__best">${escapeHtml(game.stat?.label || 'Best')} <strong>${escapeHtml(bestText(game))}</strong></span>
                        <a class="game-card__play" href="${escapeHtml(game.url)}" aria-label="Open the ${escapeHtml(game.title)} overview">View game ${icons.arrow}</a>
                    </div>
                </div>
            </article>`;
    };

    const row = (game) => `
        <article class="game-row" style="${accentStyle(game)}">
            <a class="game-row__art" href="${escapeHtml(game.url)}" aria-hidden="true" tabindex="-1">
                <img src="${escapeHtml(game.thumb)}" alt="" width="320" height="200" loading="lazy" decoding="async">
            </a>
            <div class="game-row__text">
                <p class="game-row__eyebrow">${escapeHtml(game.category)} <span aria-hidden="true">·</span> ${escapeHtml(game.difficultyLabel)}</p>
                <h3><a href="${escapeHtml(game.url)}">${escapeHtml(game.title)}</a></h3>
                <p class="game-row__desc">${escapeHtml(game.description)}</p>
                <p class="game-row__meta"><span>${icons.gamepad} ${escapeHtml(game.controls)}</span><span>${icons.trophy} ${escapeHtml(game.stat?.label || 'Best')}: <strong>${escapeHtml(bestText(game))}</strong></span></p>
            </div>
            <div class="game-row__action">
                <a class="btn btn--small btn--ghost" href="${escapeHtml(game.url)}" aria-label="Open the ${escapeHtml(game.title)} overview">Overview</a>
                <a class="btn btn--small btn--primary" href="${escapeHtml(game.playUrl)}" data-play="${escapeHtml(game.id)}" aria-label="Play ${escapeHtml(game.title)}">Play ${icons.play}</a>
            </div>
        </article>`;

    /* Header + footer ----------------------------------------------------- */

    const brand = (extra = '') => `
        <a class="brand ${extra}" href="${rootPath}index.html" aria-label="Arcade Games Portal — home">
            <img class="brand__mark" src="${rootPath}assets/brand/logo-mark.svg" alt="" width="42" height="42">
            <span class="brand__text">
                <span class="brand__name">Arcade</span>
                <span class="brand__sub">Games Portal</span>
            </span>
        </a>`;

    const navMarkup = () => navItems
        .map((item) => `<a href="${rootPath}${item.href}" data-nav="${item.page}"${item.page === currentPage ? ' aria-current="page"' : ''}>${item.label}</a>`)
        .join('');

    const headerMarkup = () => `
        <header class="site-header" data-site-header>
            <div class="site-header__inner shell">
                ${brand()}
                <nav class="site-nav" aria-label="Primary">${navMarkup()}</nav>
                <div class="header-actions">
                    <button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch theme" title="Switch theme">
                        ${icons.sun}${icons.moon}
                    </button>
                    <button class="icon-button menu-button" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu">${icons.menu}</button>
                </div>
            </div>
            <div class="mobile-menu" id="mobileMenu" hidden>
                <nav class="mobile-menu__inner shell" aria-label="Mobile">
                    ${navItems.map((item, index) => `<a href="${rootPath}${item.href}" data-menu-link${item.page === currentPage ? ' aria-current="page"' : ''}><span>${item.label}</span><span class="mobile-menu__num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span></a>`).join('')}
                    <p class="mobile-menu__note">Five original 3D games. Keyboard and touch controls. Records stay on this device.</p>
                </nav>
            </div>
        </header>`;

    const footerMarkup = () => `
        <footer class="site-footer">
            <div class="footer-grid shell">
                <div class="footer-brand">
                    ${brand()}
                    <p class="footer-brand__copy">A focused browser arcade: five original 3D games built with Three.js, free to play with no accounts and no installs. Scores and preferences stay in your browser.</p>
                    <ul class="footer-socials" aria-label="Developer links">
                        <li><a href="https://github.com/hamzza07x" target="_blank" rel="noopener noreferrer" aria-label="Muhammad Hamza on GitHub (opens in a new tab)">${icons.globe}<span>GitHub</span></a></li>
                        <li><a href="https://hamzza07x-portfollio.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Developer portfolio (opens in a new tab)">${icons.globe}<span>Portfolio</span></a></li>
                        <li><a href="mailto:hamzza07xpro@gmail.com" aria-label="Email the developer">${icons.mail}<span>Email</span></a></li>
                    </ul>
                </div>
                <nav class="footer-col" aria-labelledby="footerGames">
                    <h2 id="footerGames">Games</h2>
                    <ul>
                        ${games.map((game) => `<li><a href="${rootPath}${escapeHtml(game.url)}">${escapeHtml(game.title)}</a></li>`).join('')}
                    </ul>
                </nav>
                <nav class="footer-col" aria-labelledby="footerExplore">
                    <h2 id="footerExplore">Explore</h2>
                    <ul>
                        <li><a href="${rootPath}index.html">Home</a></li>
                        <li><a href="${rootPath}explore.html">Explore Games</a></li>
                        <li><a href="${rootPath}categories.html">Categories</a></li>
                    </ul>
                </nav>
                <nav class="footer-col" aria-labelledby="footerMore">
                    <h2 id="footerMore">More</h2>
                    <ul>
                        <li><a href="${rootPath}updates.html">Recent Development Updates</a></li>
                        <li><a href="${rootPath}about.html">About the arcade</a></li>
                        <li><a href="${rootPath}about.html#developer">Developer &amp; projects</a></li>
                        <li><a href="${rootPath}index.html#faq">FAQ</a></li>
                    </ul>
                </nav>
            </div>
            <div class="footer-bottom shell">
                <p>© ${new Date().getFullYear()} Arcade Games Portal. Built by Muhammad Hamza.</p>
                <p>HTML · CSS · JavaScript · Three.js · Static-hosted</p>
            </div>
        </footer>`;

    const renderShell = () => {
        const header = document.getElementById('siteHeader');
        const footer = document.getElementById('siteFooter');
        if (header) header.innerHTML = headerMarkup();
        if (footer) footer.innerHTML = footerMarkup();
        syncThemeControls();
    };

    /* Menu ---------------------------------------------------------------- */

    const menuButton = () => document.querySelector('[data-menu-toggle]');
    const menu = () => document.getElementById('mobileMenu');

    const focusableInHeader = () => {
        const header = document.querySelector('.site-header');
        if (!header) return [];
        return Array.from(header.querySelectorAll('a[href], button:not([disabled])'))
            .filter((element) => element.getClientRects().length > 0);
    };

    const setMenu = (open, { restoreFocus = false } = {}) => {
        const panel = menu();
        const button = menuButton();
        if (!panel || !button) return;
        const wasOpen = !panel.hidden;
        panel.hidden = !open;
        panel.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('is-locked', open);
        ['main', 'siteFooter'].forEach((id) => {
            const element = document.getElementById(id);
            if (!element) return;
            if (open) element.setAttribute('inert', '');
            else element.removeAttribute('inert');
        });
        if (open) {
            const first = panel.querySelector('a[href]');
            if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 40);
        } else if (wasOpen && restoreFocus) {
            button.focus({ preventScroll: true });
        }
    };

    const closeMenu = (options) => setMenu(false, options);

    /* Events -------------------------------------------------------------- */

    document.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        if (target.closest('[data-theme-toggle]')) {
            event.preventDefault();
            toggleTheme();
            return;
        }

        const menuToggle = target.closest('[data-menu-toggle]');
        if (menuToggle) {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            setMenu(!isOpen, { restoreFocus: isOpen });
            return;
        }

        if (target.closest('[data-menu-link]')) {
            closeMenu();
            return;
        }

        if (menu() && !menu().hidden && !target.closest('#mobileMenu') && !target.closest('.site-header__inner')) {
            closeMenu();
            return;
        }

        const playLink = target.closest('[data-play]');
        if (playLink) {
            recordPlay(playLink.getAttribute('data-play'));
        }
    });

    document.addEventListener('keydown', (event) => {
        const panel = menu();
        if (!panel || panel.hidden) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeMenu({ restoreFocus: true });
            return;
        }

        if (event.key === 'Tab') {
            const focusable = focusableInHeader();
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1020 && menu() && !menu().hidden) closeMenu();
    });

    window.addEventListener('storage', (event) => {
        if (event.key === THEME_KEY) {
            setTheme(event.newValue === 'light' ? 'light' : 'dark');
        }
    });

    /* Public API ---------------------------------------------------------- */

    window.ArcadeSite = {
        games,
        categories,
        gameById: (id) => gameByIdMap.get(id) || null,
        categoryByName: (name) => categoryByName.get(name) || null,
        categorySlug,
        recordPlay,
        playCount,
        readPlays,
        bestValue,
        bestText,
        timeText,
        formatNumber,
        formatTime,
        formatDate,
        formatBest,
        escapeHtml,
        difficultyBars,
        card,
        row,
        icons,
        theme: currentTheme,
        setTheme,
        toggleTheme,
        storage,
        randomGame: () => games[Math.floor(Math.random() * games.length)]
    };

    const init = () => {
        renderShell();
        const header = document.querySelector('.site-header');
        if (header) {
            const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
            onScroll();
            window.addEventListener('scroll', onScroll, { passive: true });
        }
        document.dispatchEvent(new CustomEvent('arcade:ready'));
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
