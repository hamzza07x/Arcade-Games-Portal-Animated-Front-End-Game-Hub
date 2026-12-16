/* ==========================================================================
   Arcade Games Portal — shared platform shell
   Navigation, theme, storage, favorites, recents, cards and small helpers.
   Every page includes this file; page-specific rendering lives in pages.js.
   ========================================================================== */

(() => {
    'use strict';

    const THEME_KEY = 'arcade-theme';
    const FAV_KEY = 'arcade-favorites';
    const RECENT_KEY = 'arcade-recent';
    const PLAYS_KEY = 'arcade-play-stats';
    const MAX_RECENT = 6;

    const root = document.documentElement;
    const games = (Array.isArray(window.ARCADE_GAMES) ? window.ARCADE_GAMES : [])
        .filter((game) => game.available !== false);
    const categories = Array.isArray(window.ARCADE_CATEGORIES) ? window.ARCADE_CATEGORIES : [];
    const gameByIdMap = new Map(games.map((game) => [game.id, game]));
    const categoryByName = new Map(categories.map((category) => [category.name, category]));
    const art = window.ARCADE_ART || {};

    const icons = {
        mark: '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6.5 23.5 13 8.5l4.4 8.1 2.8-4.3 5.3 11.2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="26" r="1.6" fill="currentColor"/><circle cx="23" cy="26" r="1.6" fill="currentColor"/></svg>',
        sun: '<svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
        moon: '<svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
        menu: '<span class="menu-button__lines" aria-hidden="true"><i></i><i></i><i></i></span>',
        arrow: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        play: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor"/></svg>',
        heart: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.2 4.9 13a4.8 4.8 0 0 1 0-6.8 4.8 4.8 0 0 1 6.8 0l.3.4.3-.4a4.8 4.8 0 0 1 6.8 0 4.8 4.8 0 0 1 0 6.8Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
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
        trash: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M9 7V4.8h6V7M7 7l.8 12.2h8.4L17 7M10 11v4.5M14 11v4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    };

    const navItems = [
        { page: 'home', label: 'Home', href: 'index.html' },
        { page: 'explore', label: 'Explore Games', short: 'Explore', href: 'explore.html' },
        { page: 'categories', label: 'Categories', href: 'categories.html' },
        { page: 'favorites', label: 'My Favorites', short: 'Favorites', href: 'favorites.html' },
        { page: 'recent', label: 'Recently Played', short: 'Recent', href: 'recently-played.html' },
        { page: 'updates', label: 'Updates', href: 'updates.html' },
        { page: 'about', label: 'About', href: 'about.html' }
    ];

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
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    };

    const readFavorites = () => {
        const saved = readJSON(FAV_KEY, []);
        if (!Array.isArray(saved)) return [];
        return saved.filter((id) => gameByIdMap.has(id));
    };

    const writeFavorites = (ids) => storage.set(FAV_KEY, JSON.stringify([...new Set(ids)]));

    const readRecent = () => {
        const saved = readJSON(RECENT_KEY, []);
        if (!Array.isArray(saved)) return [];
        return saved
            .filter((entry) => entry && gameByIdMap.has(entry.id))
            .sort((first, second) => Number(second.at) - Number(first.at))
            .slice(0, MAX_RECENT);
    };

    const readPlays = () => {
        const saved = readJSON(PLAYS_KEY, {});
        return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    };

    const playCount = (id) => Math.max(0, Number(readPlays()[id]) || 0);

    const recordPlay = (id) => {
        if (!gameByIdMap.has(id)) return;
        const now = Date.now();
        const recent = [
            { id, at: now },
            ...readRecent().filter((entry) => entry.id !== id)
        ].slice(0, MAX_RECENT);
        storage.set(RECENT_KEY, JSON.stringify(recent));
        const plays = readPlays();
        plays[id] = Math.max(0, Number(plays[id]) || 0) + 1;
        storage.set(PLAYS_KEY, JSON.stringify(plays));
        document.dispatchEvent(new CustomEvent('arcade:recent', { detail: { id } }));
    };

    const clearRecent = () => {
        storage.set(RECENT_KEY, '[]');
        document.dispatchEvent(new CustomEvent('arcade:recent', { detail: { cleared: true } }));
    };

    const isFavorite = (id) => readFavorites().includes(id);

    const toggleFavorite = (id) => {
        if (!gameByIdMap.has(id)) return false;
        const favorites = readFavorites();
        const exists = favorites.includes(id);
        const next = exists ? favorites.filter((item) => item !== id) : [...favorites, id];
        writeFavorites(next);
        const game = gameByIdMap.get(id);
        toast(exists ? `${game.title} removed from favorites` : `${game.title} saved to favorites`);
        syncFavoriteButtons();
        document.dispatchEvent(new CustomEvent('arcade:favorites', { detail: { id, active: !exists } }));
        return !exists;
    };

    const syncFavoriteButtons = () => {
        const favorites = new Set(readFavorites());
        document.querySelectorAll('[data-favorite]').forEach((button) => {
            const id = button.getAttribute('data-favorite');
            const active = favorites.has(id);
            const game = gameByIdMap.get(id);
            button.setAttribute('aria-pressed', String(active));
            const action = active ? 'Remove' : 'Add';
            const suffix = active ? 'from' : 'to';
            button.setAttribute('aria-label', `${action} ${game?.title || 'game'} ${suffix} favorites`);
            button.setAttribute('title', `${action} ${game?.title || 'game'} ${suffix} favorites`);
        });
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
        if (themeMeta) themeMeta.setAttribute('content', isDark ? '#070b10' : '#f2ede2');
    };

    const setTheme = (theme, persist = false) => {
        root.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
        if (persist) storage.set(THEME_KEY, theme);
        syncThemeControls();
    };

    const toggleTheme = () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);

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
        const date = new Date(`${iso}T12:00:00`);
        if (Number.isNaN(date.getTime())) return iso;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const relativeTime = (timestamp) => {
        const value = Number(timestamp);
        if (!value) return 'Played recently';
        const diff = Math.max(0, Date.now() - value);
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes} min ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
        return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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

    /* Art + cards --------------------------------------------------------- */

    const artFor = (game) => art[game?.thumbnail || game?.id] || '';

    const categorySlug = (name) => categoryByName.get(name)?.slug || String(name || '').toLowerCase().replaceAll(/[^a-z0-9]+/g, '-');

    const difficultyBars = (game) => {
        const level = Math.max(1, Math.min(3, Number(game.difficulty) || 1));
        return `<span class="difficulty" role="img" aria-label="Difficulty: ${escapeHtml(game.difficultyLabel)}">${[1, 2, 3].map((step) => `<i class="${step <= level ? 'is-on' : ''}"></i>`).join('')}</span>`;
    };

    const favoriteButton = (game) => {
        const active = isFavorite(game.id);
        const action = active ? 'Remove' : 'Add';
        const suffix = active ? 'from' : 'to';
        return `<button class="fav-button" type="button" data-favorite="${escapeHtml(game.id)}" aria-pressed="${active}" aria-label="${action} ${escapeHtml(game.title)} ${suffix} favorites" title="${action} ${escapeHtml(game.title)} ${suffix} favorites">${icons.heart}</button>`;
    };

    const card = (game) => {
        const href = game.url;
        return `
            <article class="game-card" data-game-card="${escapeHtml(game.id)}" style="--accent:${escapeHtml(game.accent)};--accent-2:${escapeHtml(game.accent2 || game.accent)}">
                <a class="game-card__art" href="${escapeHtml(href)}" aria-label="Open the ${escapeHtml(game.title)} overview">
                    ${artFor(game)}
                    <span class="game-card__badges">
                        <span class="game-card__badge game-card__badge--accent">3D</span>
                        <span class="game-card__badge">${escapeHtml(game.category)}</span>
                    </span>
                </a>
                ${favoriteButton(game)}
                <div class="game-card__body">
                    <div class="game-card__meta">
                        <span>${escapeHtml(game.category)}</span>
                        <span>${difficultyBars(game)} ${escapeHtml(game.difficultyLabel)}</span>
                    </div>
                    <h3><a href="${escapeHtml(href)}">${escapeHtml(game.title)}</a></h3>
                    <p>${escapeHtml(game.description)}</p>
                    <div class="game-card__foot">
                        <span class="game-card__best">${escapeHtml(game.stat?.label || 'Best')} <strong>${escapeHtml(bestText(game))}</strong></span>
                        <a class="game-card__play" href="${escapeHtml(href)}" aria-label="Open ${escapeHtml(game.title)} to play">Play ${icons.arrow}</a>
                    </div>
                </div>
            </article>`;
    };

    const row = (game, { action = 'Play' } = {}) => `
        <article class="game-row" style="--accent:${escapeHtml(game.accent)};--accent-2:${escapeHtml(game.accent2 || game.accent)}">
            <a class="game-row__art" href="${escapeHtml(game.url)}" aria-label="Open ${escapeHtml(game.title)} overview">${artFor(game)}</a>
            <div class="game-row__text">
                <h3><a href="${escapeHtml(game.url)}">${escapeHtml(game.title)}</a></h3>
                <p>${escapeHtml(game.description)}</p>
                <div class="game-row__meta">
                    <span>${escapeHtml(game.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(game.difficultyLabel)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(bestText(game))}</span>
                </div>
            </div>
            <div class="game-row__action">
                <a href="${escapeHtml(game.url)}" aria-label="Open ${escapeHtml(game.title)}">${action} ${icons.arrow}</a>
            </div>
        </article>`;

    /* Header + footer ----------------------------------------------------- */

    const brand = (extra = '') => `
        <a class="brand ${extra}" href="index.html" aria-label="Arcade Games Portal — home">
            <span class="brand__mark">${icons.mark}</span>
            <span class="brand__text">
                <span class="brand__name">Arcade</span>
                <span class="brand__sub">Games Portal</span>
            </span>
        </a>`;

    const navMarkup = () => navItems
        .map((item) => `<a href="${item.href}" data-nav="${item.page}"${item.page === document.body.dataset.page ? ' aria-current="page"' : ''}>${item.label}</a>`)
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
                <div class="mobile-menu__inner shell">
                    ${navItems.map((item, index) => `<a href="${item.href}" data-menu-link${item.page === document.body.dataset.page ? ' aria-current="page"' : ''}><span>${item.label}</span><span>${String(index + 1).padStart(2, '0')}</span></a>`).join('')}
                    <p class="mobile-menu__note">Five 3D cabinets. Local records. No installs.</p>
                </div>
            </div>
        </header>`;

    const footerMarkup = () => `
        <footer class="site-footer">
            <div class="footer-grid shell">
                <div class="footer-brand">
                    ${brand()}
                    <p>A small, deliberate 3D arcade. Five games, one shared language, and records that stay on your device.</p>
                    <div class="footer-brand__badges">
                        <span class="chip">5 games</span>
                        <span class="chip">100% local</span>
                        <span class="chip">No installs</span>
                    </div>
                </div>
                <div class="footer-col">
                    <h2>Explore</h2>
                    <ul>
                        <li><a href="index.html">Home</a></li>
                        <li><a href="explore.html">Explore games</a></li>
                        <li><a href="categories.html">Categories</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h2>Your arcade</h2>
                    <ul>
                        <li><a href="favorites.html">My favorites</a></li>
                        <li><a href="recently-played.html">Recently played</a></li>
                        <li><a href="updates.html">Updates</a></li>
                    </ul>
                </div>
                <div class="footer-col">
                    <h2>About</h2>
                    <ul>
                        <li><a href="about.html">The project</a></li>
                        <li><a href="about.html#tech">Technology</a></li>
                        <li><a href="updates.html">Changelog</a></li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom shell">
                <span>© ${new Date().getFullYear()} Arcade Games Portal. Built for the love of the loop.</span>
                <span>HTML · CSS · JavaScript · Three.js</span>
            </div>
        </footer>`;

    const renderShell = () => {
        const header = document.getElementById('siteHeader');
        const footer = document.getElementById('siteFooter');
        if (header) header.innerHTML = headerMarkup();
        if (footer) footer.innerHTML = footerMarkup();
        syncThemeControls();
        syncFavoriteButtons();
    };

    /* Toast --------------------------------------------------------------- */

    let toastTimer = 0;
    const toast = (message) => {
        if (!message) return;
        let element = document.querySelector('.toast');
        if (!element) {
            element = document.createElement('div');
            element.className = 'toast';
            element.setAttribute('role', 'status');
            element.setAttribute('aria-live', 'polite');
            document.body.appendChild(element);
        }
        element.textContent = message;
        window.clearTimeout(toastTimer);
        requestAnimationFrame(() => element.classList.add('is-visible'));
        toastTimer = window.setTimeout(() => element.classList.remove('is-visible'), 2300);
    };

    /* Menu ---------------------------------------------------------------- */

    const menuButton = () => document.querySelector('[data-menu-toggle]');
    const menu = () => document.getElementById('mobileMenu');

    const setMenu = (open) => {
        const panel = menu();
        const button = menuButton();
        if (!panel || !button) return;
        panel.hidden = !open;
        panel.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('is-locked', open);
    };

    const closeMenu = () => setMenu(false);

    /* Events -------------------------------------------------------------- */

    document.addEventListener('click', (event) => {
        const favorite = event.target.closest('[data-favorite]');
        if (favorite) {
            event.preventDefault();
            toggleFavorite(favorite.getAttribute('data-favorite'));
            return;
        }

        const themeToggle = event.target.closest('[data-theme-toggle]');
        if (themeToggle) {
            event.preventDefault();
            toggleTheme();
            return;
        }

        const menuToggle = event.target.closest('[data-menu-toggle]');
        if (menuToggle) {
            const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
            setMenu(!isOpen);
            return;
        }

        if (event.target.closest('[data-menu-link]')) {
            closeMenu();
            return;
        }

        const playLink = event.target.closest('[data-play]');
        if (playLink) {
            recordPlay(playLink.getAttribute('data-play'));
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menu() && !menu().hidden) {
            closeMenu();
            menuButton()?.focus();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1020) closeMenu();
    });

    document.addEventListener('arcade:favorites', () => {
        if (typeof window.ArcadePages?.refresh === 'function') window.ArcadePages.refresh();
    });

    document.addEventListener('arcade:recent', () => {
        if (typeof window.ArcadePages?.refresh === 'function') window.ArcadePages.refresh();
    });

    /* Public API ---------------------------------------------------------- */

    const api = {
        games,
        categories,
        gameById: (id) => gameByIdMap.get(id) || null,
        categoryByName: (name) => categoryByName.get(name) || null,
        categorySlug,
        readFavorites,
        isFavorite,
        toggleFavorite,
        readRecent,
        recordPlay,
        clearRecent,
        playCount,
        readPlays,
        bestValue,
        bestText,
        timeText,
        formatNumber,
        formatTime,
        formatDate,
        formatBest,
        relativeTime,
        escapeHtml,
        difficultyBars,
        artFor,
        card,
        row,
        icons,
        theme: currentTheme,
        setTheme,
        toggleTheme,
        toast,
        storage,
        randomGame: () => games[Math.floor(Math.random() * games.length)]
    };

    window.ArcadeSite = api;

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
