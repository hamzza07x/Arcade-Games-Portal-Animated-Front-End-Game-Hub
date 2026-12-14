/* ==========================================================================
   Arcade Games Portal — hub behaviour
   Renders the collection from games.js, then handles discovery, favourites,
   recent history, local bests, theme, boot screen and game launches.
   ========================================================================== */

(() => {
    'use strict';

    const root = document.documentElement;
    const body = document.body;
    const THEME_KEY = 'arcade-theme';
    const FAV_KEY = 'arcade-favorites';
    const RECENT_KEY = 'arcade-recent';
    const MAX_RECENT = 6;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const games = Array.isArray(window.ARCADE_GAMES) ? window.ARCADE_GAMES : [];
    const categories = Array.isArray(window.ARCADE_CATEGORIES) ? window.ARCADE_CATEGORIES : [];
    const art = window.ARCADE_ART || {};
    const updates = Array.isArray(window.ARCADE_UPDATES) ? window.ARCADE_UPDATES : [];
    const updateCategories = Array.isArray(window.ARCADE_UPDATE_CATEGORIES) ? window.ARCADE_UPDATE_CATEGORIES : [];
    const gamesById = new Map(games.map((game) => [game.id, game]));
    const availableGames = games.filter((game) => game.available !== false);

    const els = {
        boot: document.getElementById('bootScreen'),
        bootFill: document.getElementById('bootFill'),
        bootPercent: document.getElementById('bootPercent'),
        bootStatus: document.getElementById('bootStatus'),
        header: document.getElementById('siteHeader'),
        menuToggle: document.getElementById('menuToggle'),
        mobileMenu: document.getElementById('mobileMenu'),
        themeToggle: document.getElementById('themeToggle'),
        themeColorMeta: document.querySelector('meta[name="theme-color"]'),
        gameGrid: document.getElementById('gameGrid'),
        gameEmpty: document.getElementById('gameEmpty'),
        emptyCopy: document.getElementById('emptyCopy'),
        emptyReset: document.getElementById('emptyReset'),
        resultCount: document.getElementById('resultCount'),
        resetFilters: document.getElementById('resetFilters'),
        filterRow: document.getElementById('filterRow'),
        categoryGrid: document.getElementById('categoryGrid'),
        search: document.getElementById('gameSearch'),
        clearSearch: document.getElementById('clearSearch'),
        favFilter: document.getElementById('favFilter'),
        favCount: document.getElementById('favCount'),
        recentRail: document.getElementById('recentRail'),
        recentEmpty: document.getElementById('recentEmpty'),
        clearRecent: document.getElementById('clearRecent'),
        updatesList: document.getElementById('updatesList'),
        updatesEmpty: document.getElementById('updatesEmpty'),
        launchOverlay: document.getElementById('launchOverlay'),
        launchCategory: document.getElementById('launchCategory'),
        launchTitle: document.getElementById('launchTitle'),
        launchNote: document.getElementById('launchNote')
    };

    const state = {
        query: '',
        category: 'All Games',
        favoritesOnly: false,
        favorites: new Set(),
        recent: [],
        menuOpen: false,
        launchPending: false
    };

    /* ---------------------------------------------------------------------
       Safe storage helpers
       --------------------------------------------------------------------- */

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
        },
        remove(key) {
            try {
                localStorage.removeItem(key);
            } catch (error) {
                /* Storage can be unavailable in private or restricted contexts. */
            }
        }
    };

    const readJSON = (key, fallback) => {
        const raw = storage.get(key);
        if (!raw) return fallback;
        try {
            const parsed = JSON.parse(raw);
            return parsed ?? fallback;
        } catch (error) {
            return fallback;
        }
    };

    const loadPreferences = () => {
        const savedFavorites = readJSON(FAV_KEY, []);
        if (Array.isArray(savedFavorites)) {
            state.favorites = new Set(savedFavorites.filter((id) => gamesById.has(id)));
        }

        const savedRecent = readJSON(RECENT_KEY, []);
        if (Array.isArray(savedRecent)) {
            state.recent = savedRecent
                .filter((entry) => entry && typeof entry.id === 'string' && gamesById.has(entry.id))
                .slice(0, MAX_RECENT)
                .map((entry) => ({ id: entry.id, at: Number(entry.at) || 0 }));
        }
    };

    const saveFavorites = () => {
        storage.set(FAV_KEY, JSON.stringify(Array.from(state.favorites)));
    };

    const saveRecent = () => {
        storage.set(RECENT_KEY, JSON.stringify(state.recent));
    };

    const recordLaunch = (game) => {
        state.recent = [
            { id: game.id, at: Date.now() },
            ...state.recent.filter((entry) => entry.id !== game.id)
        ].slice(0, MAX_RECENT);
        saveRecent();
        renderRecent();
    };

    /* ---------------------------------------------------------------------
       Local best scores
       --------------------------------------------------------------------- */

    const readStoredNumber = (key) => {
        const raw = storage.get(key);
        if (raw === null || raw === '') return null;
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
    };

    const readBest = (stat) => {
        if (!stat || !Array.isArray(stat.keys)) return null;
        const values = stat.keys
            .map((key) => readStoredNumber(key))
            .filter((value) => value !== null && value > 0);
        if (!values.length) return null;
        return stat.mode === 'min' ? Math.min(...values) : Math.max(...values);
    };

    const formatTime = (seconds) => {
        const whole = Math.max(0, Math.round(seconds));
        const minutes = Math.floor(whole / 60);
        const remainder = whole % 60;
        return minutes > 0 ? `${minutes}:${String(remainder).padStart(2, '0')}` : `${remainder}s`;
    };

    const formatStat = (stat, value) => {
        if (value === null || value === undefined) return '—';
        switch (stat.format) {
            case 'score':
                return Math.round(value).toLocaleString('en-US');
            case 'time':
                return formatTime(value);
            case 'ms':
                return `${Math.round(value)} ms`;
            case 'moves':
                return `${Math.round(value)}`;
            case 'wins':
                return `${Math.round(value)}`;
            case 'streak':
                return `${Math.round(value)}`;
            case 'level':
                return `${Math.round(value)}`;
            default:
                return String(value);
        }
    };

    const statLabel = (stat) => (stat && stat.label ? stat.label : 'Personal best');

    const updateStats = () => {
        document.querySelectorAll('[data-best-game]').forEach((element) => {
            const game = gamesById.get(element.getAttribute('data-best-game'));
            if (!game || !game.stat) return;
            const best = readBest(game.stat);
            element.textContent = formatStat(game.stat, best);
            element.title = best === null ? 'No record yet' : `${statLabel(game.stat)}: ${formatStat(game.stat, best)}`;
        });
    };

    /* ---------------------------------------------------------------------
       Boot screen
       --------------------------------------------------------------------- */

    const bootStart = performance.now();
    let bootProgress = 0;
    let bootFinished = false;

    const renderBoot = () => {
        if (!els.bootFill || !els.bootPercent) return;
        const value = Math.round(bootProgress);
        els.bootFill.style.width = `${value}%`;
        els.bootPercent.textContent = `${value}%`;
        if (els.bootStatus) {
            els.bootStatus.textContent = value < 40
                ? 'Loading the library'
                : value < 80
                    ? 'Checking the high scores'
                    : 'Almost ready';
        }
    };

    const progressTimer = window.setInterval(() => {
        if (bootFinished || bootProgress >= 88) return;
        bootProgress = Math.min(88, bootProgress + Math.random() * 8 + 2);
        renderBoot();
    }, 140);

    const hideBoot = () => {
        root.classList.remove('is-booting');
        body.classList.add('is-ready');
        if (!els.boot) return;
        els.boot.classList.add('is-done');
        els.boot.setAttribute('aria-hidden', 'true');
        window.setTimeout(() => els.boot.remove(), 700);
    };

    const finishBoot = () => {
        if (bootFinished) return;
        bootFinished = true;
        window.clearInterval(progressTimer);
        bootProgress = 100;
        renderBoot();
        window.setTimeout(hideBoot, 320);
    };

    const minimumBoot = () => {
        const elapsed = performance.now() - bootStart;
        window.setTimeout(finishBoot, Math.max(0, 780 - elapsed));
    };

    if (document.readyState === 'complete') {
        minimumBoot();
    } else {
        window.addEventListener('load', minimumBoot, { once: true });
    }
    window.setTimeout(finishBoot, 2800);

    /* ---------------------------------------------------------------------
       Theme
       --------------------------------------------------------------------- */

    let themeTransitionTimer = 0;

    const currentTheme = () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    const syncThemeToggle = () => {
        if (!els.themeToggle) return;
        const isDark = currentTheme() === 'dark';
        const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
        els.themeToggle.setAttribute('aria-label', label);
        els.themeToggle.setAttribute('title', label);
    };

    const applyTheme = (theme, persist = false) => {
        root.setAttribute('data-theme', theme);
        if (els.themeColorMeta) {
            els.themeColorMeta.setAttribute('content', theme === 'dark' ? '#090c0a' : '#f1eee6');
        }
        syncThemeToggle();
        if (persist) storage.set(THEME_KEY, theme);
    };

    applyTheme(currentTheme());

    els.themeToggle?.addEventListener('click', () => {
        const nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
        root.classList.add('theme-transition');
        window.clearTimeout(themeTransitionTimer);
        themeTransitionTimer = window.setTimeout(() => {
            root.classList.remove('theme-transition');
        }, 520);
        applyTheme(nextTheme, true);
    });

    const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
    const handleSystemTheme = (event) => {
        if (!storage.get(THEME_KEY)) applyTheme(event.matches ? 'light' : 'dark');
    };
    if (typeof systemTheme.addEventListener === 'function') {
        systemTheme.addEventListener('change', handleSystemTheme);
    } else if (typeof systemTheme.addListener === 'function') {
        systemTheme.addListener(handleSystemTheme);
    }

    /* ---------------------------------------------------------------------
       Header and mobile navigation
       --------------------------------------------------------------------- */

    let menuCloseTimer = 0;

    const closeMenu = (returnFocus = false) => {
        if (!els.menuToggle || !els.mobileMenu || !state.menuOpen) return;
        state.menuOpen = false;
        els.menuToggle.classList.remove('is-open');
        els.menuToggle.setAttribute('aria-expanded', 'false');
        els.menuToggle.setAttribute('aria-label', 'Open menu');
        els.mobileMenu.classList.remove('is-open');
        window.clearTimeout(menuCloseTimer);
        menuCloseTimer = window.setTimeout(() => {
            if (!state.menuOpen) els.mobileMenu.hidden = true;
        }, 260);
        if (returnFocus) els.menuToggle.focus();
    };

    const openMenu = () => {
        if (!els.menuToggle || !els.mobileMenu) return;
        state.menuOpen = true;
        window.clearTimeout(menuCloseTimer);
        els.mobileMenu.hidden = false;
        els.menuToggle.classList.add('is-open');
        els.menuToggle.setAttribute('aria-expanded', 'true');
        els.menuToggle.setAttribute('aria-label', 'Close menu');
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => els.mobileMenu.classList.add('is-open'));
        });
    };

    if (els.menuToggle && els.mobileMenu) {
        els.menuToggle.addEventListener('click', () => {
            if (state.menuOpen) closeMenu();
            else openMenu();
        });

        els.mobileMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => closeMenu());
        });

        document.addEventListener('pointerdown', (event) => {
            if (!state.menuOpen) return;
            if (els.mobileMenu.contains(event.target) || els.menuToggle.contains(event.target)) return;
            closeMenu();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && state.menuOpen) closeMenu(true);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 980 && state.menuOpen) closeMenu();
        });
    }

    if (els.header) {
        let scrollPending = false;
        const syncHeader = () => {
            els.header.classList.toggle('is-scrolled', window.scrollY > 12);
            scrollPending = false;
        };
        syncHeader();
        window.addEventListener('scroll', () => {
            if (scrollPending) return;
            scrollPending = true;
            window.requestAnimationFrame(syncHeader);
        }, { passive: true });
    }

    /* Active navigation */
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const navSections = ['top', 'games', 'categories', 'updates', 'about']
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const setActiveNav = (id) => {
        navLinks.forEach((link) => {
            const isCurrent = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', isCurrent);
            if (isCurrent) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    };

    if ('IntersectionObserver' in window && navSections.length) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActiveNav(entry.target.id);
            });
        }, { rootMargin: '-38% 0px -54% 0px', threshold: 0 });
        navSections.forEach((section) => navObserver.observe(section));
    }

    /* ---------------------------------------------------------------------
       Scroll reveals
       --------------------------------------------------------------------- */

    const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
        revealItems.forEach((item) => item.classList.add('is-revealed'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
        revealItems.forEach((item) => revealObserver.observe(item));
    }

    /* ---------------------------------------------------------------------
       Helpers
       --------------------------------------------------------------------- */

    const escapeHtml = (value) => String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');

    const normalize = (value) => String(value)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const timeAgo = (timestamp) => {
        if (!timestamp) return 'Played recently';
        const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
        if (seconds < 45) return 'Just now';
        if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hr ago`;
        if (seconds < 604800) return `${Math.round(seconds / 86400)} d ago`;
        return 'Played earlier';
    };

    const categoryAccent = {
        'Classic Arcade': '#ffb072',
        Puzzle: '#a8d8c4',
        Casual: '#ffe36e',
        Strategy: '#d8e39a',
        Multiplayer: '#ffab87'
    };

    const categoryIcon = {
        'Classic Arcade': 'joystick',
        Puzzle: 'puzzle',
        Casual: 'bolt',
        Strategy: 'chess',
        Multiplayer: 'users'
    };

    const updateCategoryAccent = {
        'New Game': '#8ce0a6',
        Feature: '#ffb072',
        Improvement: '#8ad6ff',
        'Bug Fix': '#ff8a70',
        Performance: '#d5a6ff',
        Announcement: '#ffe36e'
    };

    const artFor = (game) => {
        const key = game.thumbnail || game.id;
        return art[key] || `
            <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id="fallback-${escapeHtml(game.id)}" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stop-color="#1b2a22"/>
                        <stop offset="1" stop-color="#0a100c"/>
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill="url(#fallback-${escapeHtml(game.id)})"/>
                <circle cx="200" cy="120" r="62" fill="none" stroke="${escapeHtml(game.accent || '#ffb072')}" stroke-opacity=".3" stroke-width="2"/>
                <path d="M172 94v52l46-26Z" fill="${escapeHtml(game.accent || '#ffb072')}" opacity=".7"/>
            </svg>`;
    };

    const categoriesFor = (game) => {
        if (Array.isArray(game.categories) && game.categories.length) return game.categories;
        return game.category ? [game.category] : [];
    };

    const countByCategory = (name) => availableGames.filter((game) => categoriesFor(game).includes(name)).length;

    const scrollToLibrary = () => {
        const target = document.getElementById('games');
        if (!target) return;
        target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    };

    /* ---------------------------------------------------------------------
       Filtering and search
       --------------------------------------------------------------------- */

    const matchesFilters = (game) => {
        if (game.available === false) return false;
        if (state.category !== 'All Games' && !categoriesFor(game).includes(state.category)) return false;
        if (state.favoritesOnly && !state.favorites.has(game.id)) return false;
        if (state.query) {
            const haystack = normalize(game.title);
            if (!haystack.includes(normalize(state.query))) return false;
        }
        return true;
    };

    const activeFilterCount = () => {
        let count = 0;
        if (state.query) count += 1;
        if (state.category !== 'All Games') count += 1;
        if (state.favoritesOnly) count += 1;
        return count;
    };

    const syncDiscoveryMeta = (visible) => {
        if (els.resultCount) {
            if (!visible.length) {
                els.resultCount.textContent = 'No games match the current filters.';
            } else if (activeFilterCount() === 0) {
                els.resultCount.textContent = `${availableGames.length} complete ${availableGames.length === 1 ? 'game' : 'games'}, ready to play.`;
            } else {
                els.resultCount.textContent = `${visible.length} of ${availableGames.length} games shown.`;
            }
        }
        if (els.resetFilters) els.resetFilters.hidden = activeFilterCount() === 0;

        if (els.clearSearch) els.clearSearch.hidden = !state.query;

        if (els.gameEmpty) {
            const isEmpty = visible.length === 0;
            els.gameEmpty.hidden = !isEmpty;
            if (els.gameGrid) els.gameGrid.hidden = isEmpty;
            if (isEmpty && els.emptyCopy) {
                if (state.favoritesOnly && state.favorites.size === 0) {
                    els.emptyCopy.textContent = 'You have not saved any favourites yet. Tap the heart on a game card and it will live here.';
                } else if (state.favoritesOnly) {
                    els.emptyCopy.textContent = 'None of your favourites match this search or category. Try clearing one of the filters.';
                } else if (state.query) {
                    els.emptyCopy.textContent = `Nothing in the collection matches “${state.query}”. Try a shorter title, or clear the search.`;
                } else {
                    els.emptyCopy.textContent = 'Try another category, clear the search, or let the arcade pick something for you.';
                }
            }
        }
    };

    const renderFilters = () => {
        if (!els.filterRow) return;
        const allCount = availableGames.length;
        const pills = [
            `<button class="filter-pill${state.category === 'All Games' ? ' is-active' : ''}" type="button" data-filter="All Games" aria-pressed="${state.category === 'All Games'}">All games <span class="filter-pill__count">${allCount}</span></button>`,
            ...categories.map((category) => {
                const count = countByCategory(category.name);
                const active = state.category === category.name;
                return `<button class="filter-pill${active ? ' is-active' : ''}" type="button" data-filter="${escapeHtml(category.name)}" aria-pressed="${active}">${escapeHtml(category.name)} <span class="filter-pill__count">${count}</span></button>`;
            })
        ];
        els.filterRow.innerHTML = pills.join('');
    };

    const favoriteButton = (game, extraClass = 'card-fav') => {
        const isFavorite = state.favorites.has(game.id);
        return `<button class="${extraClass}${isFavorite ? ' is-favorite' : ''}" type="button" data-favorite="${escapeHtml(game.id)}" aria-pressed="${isFavorite}" aria-label="${isFavorite ? 'Remove' : 'Add'} ${escapeHtml(game.title)} ${isFavorite ? 'from' : 'to'} favourites" title="${isFavorite ? 'Remove from favourites' : 'Add to favourites'}">
            <svg aria-hidden="true"><use href="#i-heart"></use></svg>
        </button>`;
    };

    const difficultyBars = (game) => {
        const level = Math.max(1, Math.min(3, Number(game.difficulty) || 1));
        const bars = [1, 2, 3].map((step) => `<span class="difficulty__bar${step <= level ? ' is-on' : ''}"></span>`).join('');
        return `<span class="difficulty" role="img" aria-label="Difficulty: ${escapeHtml(game.difficultyLabel || 'Unknown')}" title="Difficulty: ${escapeHtml(game.difficultyLabel || 'Unknown')}" style="--accent:${escapeHtml(game.accent || '#ffb072')}">${bars}</span>`;
    };

    const cardMarkup = (game, index) => {
        const isAvailable = game.available !== false;
        const best = game.stat ? readBest(game.stat) : null;
        const categoriesText = categoriesFor(game).join(' · ');
        const playControl = isAvailable
            ? `<a class="game-card__play" href="${escapeHtml(game.url)}" data-launch data-game="${escapeHtml(game.id)}" aria-label="Open the ${escapeHtml(game.title)} overview">
                    <span>Enter cabinet</span>
                    <svg aria-hidden="true"><use href="#i-arrow-right"></use></svg>
               </a>`
            : `<span class="game-card__play is-disabled" aria-disabled="true">
                    <span>Coming soon</span>
                    <svg aria-hidden="true"><use href="#i-clock"></use></svg>
               </span>`;

        return `
            <article class="game-card" style="--accent:${escapeHtml(game.accent || '#ffb072')}; --i:${Math.min(index, 12)}" data-game-card="${escapeHtml(game.id)}">
                <div class="game-card__visual">
                    <div class="game-art">${artFor(game)}</div>
                    <div class="game-card__badges">
                        <span class="badge" title="${escapeHtml(categoriesText)}">${escapeHtml(game.category)}</span>
                        ${isAvailable ? favoriteButton(game) : ''}
                    </div>
                    <span class="badge badge--status">${isAvailable ? 'Ready to play' : 'In the workshop'}</span>
                </div>
                <div class="game-card__body">
                    <div class="game-card__title-row">
                        <h3 class="game-card__title">${escapeHtml(game.title)}</h3>
                        ${difficultyBars(game)}
                    </div>
                    <p class="game-card__desc">${escapeHtml(game.description)}</p>
                    <div class="game-card__specs">
                        <span class="spec">
                            <svg aria-hidden="true"><use href="#i-users"></use></svg>
                            ${escapeHtml(game.players || '1 player')}
                        </span>
                        <span class="spec">
                            <svg aria-hidden="true"><use href="#i-keyboard"></use></svg>
                            ${escapeHtml(game.controls || 'Keyboard')}
                        </span>
                        ${game.stat ? `<span class="game-card__best"><span>${escapeHtml(statLabel(game.stat))}</span><strong data-best-game="${escapeHtml(game.id)}">${formatStat(game.stat, best)}</strong></span>` : ''}
                    </div>
                    ${playControl}
                </div>
            </article>`;
    };

    const renderGrid = () => {
        if (!els.gameGrid) return;
        const visible = games.filter(matchesFilters);
        els.gameGrid.innerHTML = visible.map(cardMarkup).join('');
        syncDiscoveryMeta(visible);
        updateStats();
    };

    const applyFilters = () => {
        renderFilters();
        renderGrid();
    };

    const resetFilters = (focusSearch = false) => {
        state.query = '';
        state.category = 'All Games';
        state.favoritesOnly = false;
        if (els.search) els.search.value = '';
        if (els.favFilter) els.favFilter.setAttribute('aria-pressed', 'false');
        syncFavoriteSummary();
        applyFilters();
        if (focusSearch) els.search?.focus();
    };

    /* ---------------------------------------------------------------------
       Favourites
       --------------------------------------------------------------------- */

    const syncFavoriteSummary = () => {
        if (els.favCount) els.favCount.textContent = String(state.favorites.size);
        if (els.favFilter) {
            els.favFilter.setAttribute('aria-pressed', state.favoritesOnly ? 'true' : 'false');
            els.favFilter.setAttribute('aria-label', `${state.favoritesOnly ? 'Hide' : 'Show'} favourites only (${state.favorites.size} saved)`);
        }
    };

    const toggleFavorite = (id) => {
        const game = gamesById.get(id);
        if (!game) return;
        if (state.favorites.has(id)) {
            state.favorites.delete(id);
        } else {
            state.favorites.add(id);
        }
        saveFavorites();
        syncFavoriteSummary();

        document.querySelectorAll(`[data-favorite="${CSS.escape(id)}"]`).forEach((button) => {
            const isFavorite = state.favorites.has(id);
            button.classList.toggle('is-favorite', isFavorite);
            button.setAttribute('aria-pressed', String(isFavorite));
            button.setAttribute('aria-label', `${isFavorite ? 'Remove' : 'Add'} ${game.title} ${isFavorite ? 'from' : 'to'} favourites`);
            button.title = isFavorite ? 'Remove from favourites' : 'Add to favourites';
        });

        if (state.favoritesOnly) renderGrid();
        if (els.resultCount && state.favoritesOnly && !state.favorites.size) {
            els.resultCount.textContent = 'No favourites saved yet.';
        }
    };

    /* ---------------------------------------------------------------------
       Categories
       --------------------------------------------------------------------- */

    const renderCategories = () => {
        if (!els.categoryGrid) return;
        els.categoryGrid.innerHTML = categories.map((category) => {
            const count = countByCategory(category.name);
            const accent = categoryAccent[category.name] || '#ffb072';
            const icon = categoryIcon[category.name] || category.icon || 'grid';
            return `<button class="category-card" type="button" data-category="${escapeHtml(category.name)}" style="--cat-accent:${accent}">
                <span class="category-card__top">
                    <span class="category-card__icon" aria-hidden="true">
                        <svg><use href="#i-${escapeHtml(icon)}"></use></svg>
                    </span>
                    <span class="category-card__count">${String(count).padStart(2, '0')} games</span>
                </span>
                <h3>${escapeHtml(category.name)}</h3>
                <p>${escapeHtml(category.blurb)}</p>
                <span class="category-card__cta">
                    Browse category
                    <svg aria-hidden="true"><use href="#i-arrow-right"></use></svg>
                </span>
            </button>`;
        }).join('');
    };

    /* ---------------------------------------------------------------------
       Recently played
       --------------------------------------------------------------------- */

    const renderRecent = () => {
        if (!els.recentRail) return;
        const entries = state.recent
            .map((entry) => ({ game: gamesById.get(entry.id), at: entry.at }))
            .filter((entry) => entry.game && entry.game.available !== false);

        els.recentRail.innerHTML = entries.map(({ game, at }) => `
            <a class="recent-card" href="${escapeHtml(game.url)}" data-launch data-game="${escapeHtml(game.id)}" aria-label="Open the ${escapeHtml(game.title)} overview">
                <span class="recent-card__art" aria-hidden="true">${artFor(game)}</span>
                <span class="recent-card__body">
                    <small>${escapeHtml(game.category)}</small>
                    <strong>${escapeHtml(game.title)}</strong>
                    <span>${timeAgo(at)}</span>
                </span>
                <span class="recent-card__arrow" aria-hidden="true"><svg><use href="#i-arrow-right"></use></svg></span>
            </a>`).join('');

        const hasEntries = entries.length > 0;
        els.recentRail.hidden = !hasEntries;
        if (els.recentEmpty) els.recentEmpty.hidden = hasEntries;
        if (els.clearRecent) els.clearRecent.hidden = !hasEntries;
    };

    /* ---------------------------------------------------------------------
       Developer updates
       --------------------------------------------------------------------- */

    const formatUpdateDate = (value) => {
        const parsed = new Date(`${value}T12:00:00`);
        if (Number.isNaN(parsed.getTime())) return value || 'Undated';
        return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const updateGameLinks = (entry) => {
        const ids = Array.isArray(entry.games) ? entry.games : (entry.game ? [entry.game] : []);
        return ids
            .map((id) => gamesById.get(id))
            .filter((game) => game && game.available !== false);
    };

    const renderUpdates = () => {
        if (!els.updatesList) return;
        const sorted = updates
            .slice()
            .sort((first, second) => String(second.date || '').localeCompare(String(first.date || '')));

        els.updatesList.innerHTML = sorted.map((entry, index) => {
            const category = updateCategories.includes(entry.category) ? entry.category : 'Announcement';
            const accent = updateCategoryAccent[category] || '#ffb072';
            const linkedGames = updateGameLinks(entry);
            return `
                <article class="update-card${index === 0 ? ' update-card--latest' : ''}" style="--update-accent:${accent}">
                    <div class="update-card__top">
                        <span class="update-card__cat">
                            <span class="update-card__dot" aria-hidden="true"></span>
                            ${escapeHtml(category)}
                        </span>
                        ${index === 0 ? '<span class="update-card__latest">Latest</span>' : ''}
                        <span class="update-card__version">v${escapeHtml(entry.version || '1.0.0')}</span>
                        <time class="update-card__date" datetime="${escapeHtml(entry.date || '')}">${escapeHtml(formatUpdateDate(entry.date))}</time>
                    </div>
                    <h3>${escapeHtml(entry.title || 'Untitled update')}</h3>
                    <p>${escapeHtml(entry.description || '')}</p>
                    ${linkedGames.length ? `
                        <div class="update-card__games">
                            ${linkedGames.map((game) => `
                                <a class="update-game" href="${escapeHtml(game.url)}">
                                    ${escapeHtml(game.title)}
                                    <svg aria-hidden="true"><use href="#i-arrow-right"></use></svg>
                                </a>`).join('')}
                        </div>` : ''}
                </article>`;
        }).join('');

        els.updatesList.hidden = sorted.length === 0;
        if (els.updatesEmpty) els.updatesEmpty.hidden = sorted.length > 0;
    };

    /* ---------------------------------------------------------------------
       Game launch
       --------------------------------------------------------------------- */

    const launchGame = (game, event) => {
        if (!game || game.available === false) return;
        if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
        if (event) event.preventDefault();
        if (state.launchPending) return;
        state.launchPending = true;

        closeMenu();
        recordLaunch(game);
        updateStats();

        if (els.launchCategory) els.launchCategory.textContent = game.category;
        if (els.launchTitle) els.launchTitle.textContent = game.title;
        if (els.launchNote) els.launchNote.textContent = `Opening ${game.title} · overview & controls`;

        if (els.launchOverlay) {
            els.launchOverlay.classList.add('is-active');
            els.launchOverlay.setAttribute('aria-hidden', 'false');
        }
        body.style.overflow = 'hidden';

        const delay = reduceMotion.matches ? 260 : 850;
        window.setTimeout(() => {
            window.location.assign(game.url);
        }, delay);
    };

    const launchRandom = () => {
        if (!availableGames.length) return;
        const pool = availableGames.length > 1 ? availableGames : availableGames.slice();
        const lastRecent = state.recent[0]?.id;
        let selection = pool[Math.floor(Math.random() * pool.length)];
        if (state.recent.length < availableGames.length - 1) {
            let guard = 0;
            while (selection.id === lastRecent && guard < 20) {
                selection = pool[Math.floor(Math.random() * pool.length)];
                guard += 1;
            }
        }
        launchGame(selection);
    };

    /* ---------------------------------------------------------------------
       Wiring
       --------------------------------------------------------------------- */

    els.filterRow?.addEventListener('click', (event) => {
        const pill = event.target.closest('[data-filter]');
        if (!pill) return;
        state.category = pill.getAttribute('data-filter') || 'All Games';
        applyFilters();
    });

    els.search?.addEventListener('input', () => {
        state.query = els.search.value.trim();
        renderGrid();
    });

    els.search?.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && els.search.value) {
            state.query = '';
            els.search.value = '';
            renderGrid();
            els.search.focus();
        }
    });

    els.clearSearch?.addEventListener('click', () => {
        state.query = '';
        if (els.search) {
            els.search.value = '';
            els.search.focus();
        }
        renderGrid();
    });

    els.favFilter?.addEventListener('click', () => {
        state.favoritesOnly = !state.favoritesOnly;
        syncFavoriteSummary();
        renderGrid();
    });

    els.resetFilters?.addEventListener('click', () => resetFilters(false));
    els.emptyReset?.addEventListener('click', () => resetFilters(true));

    els.categoryGrid?.addEventListener('click', (event) => {
        const card = event.target.closest('[data-category]');
        if (!card) return;
        state.category = card.getAttribute('data-category') || 'All Games';
        state.favoritesOnly = false;
        state.query = '';
        if (els.search) els.search.value = '';
        syncFavoriteSummary();
        applyFilters();
        scrollToLibrary();
    });

    els.gameGrid?.addEventListener('click', (event) => {
        const favorite = event.target.closest('[data-favorite]');
        if (!favorite) return;
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(favorite.getAttribute('data-favorite'));
    });

    els.clearRecent?.addEventListener('click', () => {
        state.recent = [];
        storage.remove(RECENT_KEY);
        renderRecent();
    });

    document.addEventListener('click', (event) => {
        const launch = event.target.closest('[data-launch]');
        if (launch) {
            const game = gamesById.get(launch.getAttribute('data-game'));
            if (game) launchGame(game, event);
            return;
        }

        const random = event.target.closest('[data-random]');
        if (random) {
            event.preventDefault();
            launchRandom();
        }
    });

    window.addEventListener('pageshow', () => {
        state.launchPending = false;
        body.style.overflow = '';
        if (els.launchOverlay) {
            els.launchOverlay.classList.remove('is-active');
            els.launchOverlay.setAttribute('aria-hidden', 'true');
        }
        loadPreferences();
        syncFavoriteSummary();
        renderRecent();
        renderGrid();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        updateStats();
        renderRecent();
    });

    /* ---------------------------------------------------------------------
       Initial render
       --------------------------------------------------------------------- */

    loadPreferences();
    syncFavoriteSummary();

    document.querySelectorAll('[data-game-count]').forEach((element) => {
        element.textContent = String(availableGames.length);
    });

    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    renderCategories();
    renderRecent();
    renderUpdates();
    applyFilters();
})();
