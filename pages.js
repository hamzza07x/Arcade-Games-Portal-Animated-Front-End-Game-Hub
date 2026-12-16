/* ==========================================================================
   Arcade Games Portal — page renderers
   Each route has its own static HTML shell; this file fills the content.
   Real URLs, real browser history, no hash-only routing.
   ========================================================================== */

(() => {
    'use strict';

    const site = window.ArcadeSite;
    const content = document.getElementById('pageContent');
    if (!site || !content) return;

    const page = document.body.dataset.page || 'home';
    const games = site.games;
    const categories = site.categories;
    const updates = (Array.isArray(window.ARCADE_UPDATES) ? window.ARCADE_UPDATES : [])
        .slice()
        .sort((first, second) => second.date.localeCompare(first.date));
    const updateCategories = Array.isArray(window.ARCADE_UPDATE_CATEGORIES) ? window.ARCADE_UPDATE_CATEGORIES : [];
    const esc = site.escapeHtml;

    const state = {
        search: '',
        category: 'all',
        difficulty: 'all',
        favoritesOnly: false,
        sort: 'featured',
        view: 'grid',
        updateCategory: 'all'
    };

    const icons = site.icons;

    /* URL state ----------------------------------------------------------- */

    const readUrlState = () => {
        const params = new URLSearchParams(window.location.search);
        if (params.has('q')) state.search = params.get('q') || '';
        if (params.has('category')) {
            const value = params.get('category');
            const match = categories.find((category) => category.slug === value);
            state.category = match ? match.name : 'all';
        }
        if (params.has('difficulty')) {
            const value = (params.get('difficulty') || '').toLowerCase();
            if (['easy', 'medium', 'hard'].includes(value)) state.difficulty = value;
        }
        if (params.get('favorites') === '1') state.favoritesOnly = true;
        if (['featured', 'title', 'difficulty', 'newest'].includes(params.get('sort'))) state.sort = params.get('sort');
        if (['grid', 'list'].includes(params.get('view'))) state.view = params.get('view');
        if (params.has('type') && updateCategories.includes(params.get('type'))) state.updateCategory = params.get('type');
    };

    const syncUrl = () => {
        if (page !== 'explore') return;
        const params = new URLSearchParams();
        if (state.search) params.set('q', state.search);
        if (state.category !== 'all') params.set('category', site.categorySlug(state.category));
        if (state.difficulty !== 'all') params.set('difficulty', state.difficulty);
        if (state.favoritesOnly) params.set('favorites', '1');
        if (state.sort !== 'featured') params.set('sort', state.sort);
        if (state.view !== 'grid') params.set('view', state.view);
        const search = params.toString();
        const next = `${window.location.pathname}${search ? `?${search}` : ''}`;
        if (next !== `${window.location.pathname}${window.location.search}`) {
            window.history.replaceState(null, '', next);
        }
    };

    /* Shared bits --------------------------------------------------------- */

    const updatePreview = (entry) => `
        <article class="update-item">
            <span class="update-item__date">${esc(site.formatDate(entry.date))}</span>
            <div>
                <h3>${esc(entry.title)}</h3>
                <p>${esc(entry.description)}</p>
            </div>
            <span class="update-item__badge" data-cat="${esc(entry.category)}">${esc(entry.category)}</span>
        </article>`;

    const pageHead = (eyebrow, title, copy, meta = '') => `
        <div class="page-head shell">
            <div>
                <span class="eyebrow">${esc(eyebrow)}</span>
                <h1>${title}</h1>
                <p>${copy}</p>
            </div>
            ${meta ? `<div class="page-head__meta">${meta}</div>` : ''}
        </div>`;

    const emptyState = ({ icon = 'gamepad', title, copy, action = '' }) => `
        <div class="empty-state">
            <span class="empty-state__icon">${icons[icon] || icons.gamepad}</span>
            <h2>${esc(title)}</h2>
            <p>${esc(copy)}</p>
            ${action}
        </div>`;

    const gameLink = (game) => game.url;
    const playLink = (game, label, extra = '') => `<a class="btn btn--small ${extra}" href="${esc(game.playUrl)}" data-play="${esc(game.id)}">${label}${icons.play}</a>`;

    const homeGameCard = (game) => site.card(game);

    /* Home ---------------------------------------------------------------- */

    const featuredGames = games.filter((game) => game.featured).slice(0, 3);
    const recentGames = games.slice().sort((first, second) => second.added.localeCompare(first.added) || second.order - first.order).slice(0, 3);
    const popularGames = games.slice().sort((first, second) => site.playCount(second.id) - site.playCount(first.id) || first.order - second.order).slice(0, 3);
    const latestUpdates = updates.slice(0, 3);
    const heroMain = site.gameById('neon-rush') || games[0];
    const heroBack = site.gameById('skybound') || games[1];
    const heroSide = site.gameById('gravity-shift') || games[4];

    const heroCard = (game, variant) => `
        <a class="hero-card hero-card--${variant}" href="${esc(gameLink(game))}" style="--accent:${esc(game.accent)};--accent-2:${esc(game.accent2)}" aria-label="Open ${esc(game.title)}">
            <span class="hero-card__art">${site.artFor(game)}</span>
            <span class="hero-card__label"><span>${esc(game.title)}</span><span>${esc(game.category)}</span></span>
        </a>`;

    const home = () => `
        <section class="hero shell">
            <div class="hero__copy">
                <span class="eyebrow">Five 3D cabinets · one local arcade</span>
                <h1>ENTER THE<br>WORLD OF <em>ARCADE.</em></h1>
                <p class="hero__lead">Five hand-built 3D games. Neon streets, floating islands, a living maze, a breaking asteroid field and a tunnel with no fixed floor. No accounts. No downloads. Just one more run.</p>
                <div class="hero__actions">
                    <a class="btn btn--primary" href="explore.html">Explore Games ${icons.arrow}</a>
                    <a class="btn btn--ghost" href="explore.html" data-random>Play Random Game ${icons.spark}</a>
                </div>
                <div class="hero__note">
                    <span>${icons.gamepad} Keyboard + touch</span>
                    <span>${icons.trophy} Records saved locally</span>
                    <span>${icons.clock} Instant play</span>
                </div>
            </div>
            <div class="hero__stage" aria-label="Featured game artwork">
                <span class="hero__orbit" aria-hidden="true"></span>
                <span class="hero__orb" aria-hidden="true"></span>
                <span class="hero__ring" aria-hidden="true"></span>
                ${heroCard(heroBack, 'back')}
                ${heroCard(heroMain, 'main')}
                ${heroCard(heroSide, 'side')}
            </div>
        </section>
        <div class="shell">
            <div class="stats-strip">
                <div class="stats-strip__item"><strong>5</strong><span>Playable worlds</span></div>
                <div class="stats-strip__item"><strong>15</strong><span>Levels &amp; sectors</span></div>
                <div class="stats-strip__item"><strong>3D</strong><span>Procedural scenes</span></div>
                <div class="stats-strip__item"><strong>0</strong><span>Downloads</span></div>
            </div>

            <section class="section" aria-labelledby="featuredTitle">
                <div class="section-head">
                    <div>
                        <span class="eyebrow">Featured</span>
                        <h2 id="featuredTitle">Three good places to start.</h2>
                        <p>Different rhythms, same promise: a short run, a clear score and a reason to try again.</p>
                    </div>
                    <a class="link-arrow section-head__link" href="explore.html">All five games ${icons.arrow}</a>
                </div>
                <div class="game-grid">${featuredGames.map(homeGameCard).join('')}</div>
            </section>

            <div class="home-columns">
                <section class="section" aria-labelledby="recentTitle">
                    <div class="section-head">
                        <div>
                            <span class="eyebrow">Recently added</span>
                            <h2 id="recentTitle">New to the collection.</h2>
                        </div>
                    </div>
                    <div class="row-list">${recentGames.map((game) => site.row(game, { action: 'Open' })).join('')}</div>
                </section>
                <section class="section" aria-labelledby="popularTitle">
                    <div class="section-head">
                        <div>
                            <span class="eyebrow">Popular now</span>
                            <h2 id="popularTitle">What this device plays.</h2>
                        </div>
                    </div>
                    <div class="row-list">${popularGames.map((game) => site.row(game, { action: 'Play' })).join('')}</div>
                    <p class="home-note">Ordered by local launches. Start a cabinet to change the list.</p>
                </section>
            </div>

            <section class="section" aria-labelledby="updatesTitle">
                <div class="section-head">
                    <div>
                        <span class="eyebrow">Latest updates</span>
                        <h2 id="updatesTitle">What changed in the arcade.</h2>
                        <p>Every release, fix and performance pass lives in one honest changelog.</p>
                    </div>
                    <a class="link-arrow section-head__link" href="updates.html">Full changelog ${icons.arrow}</a>
                </div>
                <div class="update-list">${latestUpdates.map(updatePreview).join('')}</div>
            </section>
        </div>`;

    /* Explore ------------------------------------------------------------- */

    const difficultyValue = (game) => String(game.difficultyLabel || '').toLowerCase();
    const categoryCount = (name) => games.filter((game) => game.category === name).length;
    const difficultyCount = (value) => games.filter((game) => difficultyValue(game) === value).length;

    const exploreToolbar = () => `
        <div class="toolbar shell">
            <div class="toolbar__top">
                <label class="search-field">
                    <span class="sr-only">Search games</span>
                    ${icons.search}
                    <input type="search" data-search placeholder="Search by name, genre or idea…" value="${esc(state.search)}" autocomplete="off">
                    <button class="search-field__clear" type="button" data-search-clear aria-label="Clear search" ${state.search ? '' : 'hidden'}>${icons.close}</button>
                </label>
                <label class="sort-field">
                    <span>Sort</span>
                    <select data-sort aria-label="Sort games">
                        <option value="featured" ${state.sort === 'featured' ? 'selected' : ''}>Featured</option>
                        <option value="title" ${state.sort === 'title' ? 'selected' : ''}>A–Z</option>
                        <option value="difficulty" ${state.sort === 'difficulty' ? 'selected' : ''}>Easiest first</option>
                        <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Newest</option>
                    </select>
                </label>
            </div>
            <div class="filter-row" aria-label="Filter by category">
                <span class="filter-row__label">Genre</span>
                <button class="filter-chip" type="button" data-explore-category="all" aria-pressed="${state.category === 'all'}">All <span class="filter-chip__count">${games.length}</span></button>
                ${categories.map((category) => `<button class="filter-chip" type="button" data-explore-category="${esc(category.name)}" aria-pressed="${state.category === category.name}">${esc(category.name)} <span class="filter-chip__count">${categoryCount(category.name)}</span></button>`).join('')}
            </div>
            <div class="filter-row" aria-label="Filter by difficulty">
                <span class="filter-row__label">Difficulty</span>
                <button class="filter-chip" type="button" data-explore-difficulty="all" aria-pressed="${state.difficulty === 'all'}">Any</button>
                ${['easy', 'medium', 'hard'].map((level) => `<button class="filter-chip" type="button" data-explore-difficulty="${level}" aria-pressed="${state.difficulty === level}">${level[0].toUpperCase()}${level.slice(1)} <span class="filter-chip__count">${difficultyCount(level)}</span></button>`).join('')}
                <button class="filter-chip" type="button" data-explore-favorites aria-pressed="${state.favoritesOnly}">${icons.heart} Favorites only</button>
            </div>
            <div class="toolbar__bottom">
                <p class="result-line" data-result-line aria-live="polite"></p>
                <div class="view-toggle" role="group" aria-label="Result layout">
                    <button type="button" data-view="grid" aria-pressed="${state.view === 'grid'}" aria-label="Grid view">${icons.grid}</button>
                    <button type="button" data-view="list" aria-pressed="${state.view === 'list'}" aria-label="List view">${icons.list}</button>
                </div>
            </div>
        </div>`;

    const filteredGames = () => {
        const term = state.search.trim().toLowerCase();
        const favorites = new Set(site.readFavorites());
        const list = games.filter((game) => {
            if (state.category !== 'all' && game.category !== state.category) return false;
            if (state.difficulty !== 'all' && difficultyValue(game) !== state.difficulty) return false;
            if (state.favoritesOnly && !favorites.has(game.id)) return false;
            if (term) {
                const haystack = [game.title, game.description, game.category, game.difficultyLabel, ...(game.tags || [])].join(' ').toLowerCase();
                if (!haystack.includes(term)) return false;
            }
            return true;
        });
        return list.sort((first, second) => {
            switch (state.sort) {
                case 'title':
                    return first.title.localeCompare(second.title);
                case 'difficulty':
                    return first.difficulty - second.difficulty || first.order - second.order;
                case 'newest':
                    return second.added.localeCompare(first.added) || second.order - first.order;
                case 'featured':
                default:
                    return first.order - second.order;
            }
        });
    };

    const exploreResults = () => {
        const list = filteredGames();
        const label = list.length === 1 ? '1 game matches' : `${list.length} games match`;
        const resultLine = document.querySelector('[data-result-line]');
        if (resultLine) resultLine.innerHTML = `<strong>${label}</strong> your filters. Every cabinet is free and playable now.`;
        const container = document.getElementById('exploreResults');
        if (!container) return;
        if (!list.length) {
            container.innerHTML = emptyState({
                icon: 'search',
                title: 'No cabinets match that combination.',
                copy: 'Try a broader search, another genre, or clear the favorites-only filter.',
                action: '<button class="btn btn--small" type="button" data-clear-filters>Clear filters</button>'
            });
            return;
        }
        container.innerHTML = `<div class="game-grid${state.view === 'list' ? ' is-list' : ''}">${list.map(site.card).join('')}</div>`;
        site.readFavorites().forEach(() => {});
        syncExploreControls();
    };

    const syncExploreControls = () => {
        document.querySelectorAll('[data-explore-category]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-explore-category') === state.category));
        });
        document.querySelectorAll('[data-explore-difficulty]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-explore-difficulty') === state.difficulty));
        });
        document.querySelectorAll('[data-view]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-view') === state.view));
        });
        const favoritesButton = document.querySelector('[data-explore-favorites]');
        if (favoritesButton) favoritesButton.setAttribute('aria-pressed', String(state.favoritesOnly));
        const searchClear = document.querySelector('[data-search-clear]');
        if (searchClear) searchClear.hidden = !state.search;
        const input = document.querySelector('[data-search]');
        if (input && input.value !== state.search) input.value = state.search;
    };

    const explore = () => `
        ${pageHead('Explore games', 'Find your next <em>world.</em>', 'Search five self-contained 3D games by mood, genre or difficulty. Every card opens a proper overview before the first run.', `<span class="chip chip--accent">5 cabinets</span><span class="chip">Instant play</span>`)}
        ${exploreToolbar()}
        <div class="results shell" id="exploreResults"></div>`;

    /* Categories ---------------------------------------------------------- */

    const categoryGame = (category) => games.find((game) => game.category === category.name);

    const selectedCategory = () => {
        const query = new URLSearchParams(window.location.search).get('category');
        return categories.find((category) => category.slug === query) || categories[0];
    };

    const categoryDetail = (category) => {
        const game = categoryGame(category);
        if (!game) {
            return emptyState({ title: 'This category is empty.', copy: 'Explore the full collection instead.', action: '<a class="btn btn--small" href="explore.html">Explore games</a>' });
        }
        return `
            <div class="category-detail" style="--accent:${esc(game.accent)};--accent-2:${esc(game.accent2)}">
                <div class="category-detail__copy">
                    <span class="eyebrow">${esc(category.name)}</span>
                    <h2>${esc(category.blurb)}</h2>
                    <p>${esc(game.description)}</p>
                    <div class="category-detail__facts" aria-label="Game facts">
                        <span class="chip">${esc(game.players)}</span>
                        <span class="chip">${esc(game.difficultyLabel)}</span>
                        <span class="chip">Best: ${esc(site.bestText(game))}</span>
                    </div>
                    <a class="btn btn--primary" href="${esc(game.url)}">Open ${esc(game.title)} overview ${icons.arrow}</a>
                </div>
                <div class="category-detail__games">${site.card(game)}</div>
            </div>`;
    };

    const categoriesPage = () => {
        const active = selectedCategory();
        return `
            ${pageHead('Categories', 'Five genres. <em>Five worlds.</em>', 'Each cabinet belongs to one clear tradition. Pick a shelf and see the game that lives there.', `<span class="chip">${categories.length} categories</span>`)}
            <div class="shell">
                <div class="category-grid" id="categoryGrid" role="group" aria-label="Game categories">
                    ${categories.map((category) => {
                        const game = categoryGame(category);
                        return `<button class="category-card" type="button" data-category="${esc(category.slug)}" aria-pressed="${category.slug === active.slug}" style="--accent:${esc(game?.accent || '#7cf5c8')}">
                            <span class="category-card__icon">${icons[category.icon] || icons.gamepad}</span>
                            <span class="category-card__count">${categoryCount(category.name)} game${categoryCount(category.name) === 1 ? '' : 's'}</span>
                            <h2>${esc(category.name)}</h2>
                            <p>${esc(category.blurb)}</p>
                        </button>`;
                    }).join('')}
                </div>
                <div id="categoryDetail">${categoryDetail(active)}</div>
            </div>`;
    };

    /* Favorites ----------------------------------------------------------- */

    const favoritesPage = () => {
        const favorites = site.readFavorites().map((id) => site.gameById(id)).filter(Boolean);
        const head = `
            ${pageHead('My favorites', 'Your saved <em>shortlist.</em>', 'Keep the cabinets you want to come back to in one place. Saved in this browser, never uploaded.', `<span class="chip chip--accent">${favorites.length} saved</span>`)}
            <div class="collection-head shell">
                <p><strong>${favorites.length}</strong> game${favorites.length === 1 ? '' : 's'} saved to this device.</p>
                <a class="link-arrow" href="explore.html">Find more games ${icons.arrow}</a>
            </div>`;
        if (!favorites.length) {
            return `${head}<div class="shell">${emptyState({
                icon: 'heart',
                title: 'No favorites yet.',
                copy: 'Tap the heart on any game card and it will wait here for you. Favorites survive a refresh and browser restart.',
                action: '<a class="btn btn--primary" href="explore.html">Browse the collection ' + icons.arrow + '</a>'
            })}</div>`;
        }
        return `${head}<div class="shell collection-grid"><div class="game-grid">${favorites.map(site.card).join('')}</div></div>`;
    };

    /* Recently played ----------------------------------------------------- */

    const recentPage = () => {
        const recent = site.readRecent().map((entry) => ({ ...entry, game: site.gameById(entry.id) })).filter((entry) => entry.game);
        const head = `
            ${pageHead('Recently played', 'Pick up where you <em>left off.</em>', 'The arcade remembers the last six cabinets you launched on this device. Play again without starting the search over.', `<span class="chip chip--accent">${recent.length} recent</span>`)}
            <div class="collection-head shell">
                <p><strong>${recent.length}</strong> launch${recent.length === 1 ? '' : 'es'} stored locally.</p>
                ${recent.length ? `<button class="btn btn--small btn--ghost" type="button" data-clear-recent>${icons.trash} Clear history</button>` : ''}
            </div>`;
        if (!recent.length) {
            return `${head}<div class="shell">${emptyState({
                icon: 'clock',
                title: 'No runs recorded yet.',
                copy: 'Open any game and press Play. Your last six launches will appear here automatically, with a direct route back in.',
                action: '<a class="btn btn--primary" href="explore.html">Choose a game ' + icons.arrow + '</a>'
            })}</div>`;
        }
        return `${head}<div class="shell recent-list">${recent.map(({ game, at }) => `
            <article class="recent-item" style="--accent:${esc(game.accent)}">
                <a class="recent-item__art" href="${esc(game.url)}" aria-label="Open ${esc(game.title)} overview">${site.artFor(game)}</a>
                <div class="recent-item__body">
                    <h3><a href="${esc(game.url)}">${esc(game.title)}</a></h3>
                    <p>${esc(game.description)}</p>
                    <div class="recent-item__meta">
                        <span>${esc(site.relativeTime(at))}</span>
                        <span aria-hidden="true">·</span>
                        <span>${esc(game.category)}</span>
                        <span aria-hidden="true">·</span>
                        <span>Best ${esc(site.bestText(game))}</span>
                    </div>
                </div>
                <div class="recent-item__actions">
                    <a class="btn btn--small btn--ghost" href="${esc(game.url)}">Overview</a>
                    ${playLink(game, 'Play Again', 'btn--primary')}
                </div>
            </article>`).join('')}</div>`;
    };

    /* Updates ------------------------------------------------------------- */

    const updateEntries = () => state.updateCategory === 'all'
        ? updates
        : updates.filter((entry) => entry.category === state.updateCategory);

    const updateEntryMarkup = (entry) => `
        <article class="log-entry" data-entry-cat="${esc(entry.category)}">
            <div class="log-entry__aside">
                <span class="log-entry__date">${esc(site.formatDate(entry.date))}</span>
                <span class="update-item__badge" data-cat="${esc(entry.category)}">${esc(entry.category)}</span>
                <span class="log-entry__version">v${esc(entry.version)}</span>
            </div>
            <div class="log-entry__body">
                <h2>${esc(entry.title)}</h2>
                <p>${esc(entry.description)}</p>
                ${Array.isArray(entry.games) && entry.games.length ? `<div class="log-entry__games">${entry.games.map((id) => {
                    const game = site.gameById(id);
                    return game ? `<a href="${esc(game.url)}">${esc(game.title)} ${icons.arrow}</a>` : '';
                }).join('')}</div>` : ''}
            </div>
        </article>`;

    const renderUpdateList = () => {
        const list = updateEntries();
        const container = document.getElementById('changelog');
        if (!container) return;
        container.innerHTML = list.length
            ? list.map(updateEntryMarkup).join('')
            : emptyState({ icon: 'spark', title: 'Nothing in this category yet.', copy: 'Switch back to All updates to see the full release history.' });
        const count = document.querySelector('[data-update-count]');
        if (count) count.textContent = `${updates.length} entries`;
        document.querySelectorAll('[data-update-filter]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-update-filter') === state.updateCategory));
        });
    };

    const updatesPage = () => `
        ${pageHead('Developer updates', 'The honest <em>changelog.</em>', 'Only completed work: new cabinets, features, fixes and performance passes. Filter by type or read the whole history.', `<span class="chip chip--accent" data-update-count>${updates.length} entries</span>`)}
        <div class="shell">
            <div class="updates-toolbar" role="group" aria-label="Filter updates">
                <button class="filter-chip" type="button" data-update-filter="all" aria-pressed="${state.updateCategory === 'all'}">All <span class="filter-chip__count">${updates.length}</span></button>
                ${updateCategories.map((category) => {
                    const count = updates.filter((entry) => entry.category === category).length;
                    return `<button class="filter-chip" type="button" data-update-filter="${esc(category)}" aria-pressed="${state.updateCategory === category}">${esc(category)} <span class="filter-chip__count">${count}</span></button>`;
                }).join('')}
            </div>
            <div class="changelog" id="changelog">${updateEntries().map(updateEntryMarkup).join('')}</div>
        </div>`;

    /* About --------------------------------------------------------------- */

    const about = () => `
        <section class="about-hero shell">
            <div>
                <span class="eyebrow">About the arcade</span>
                <h1>A small arcade, built one world at a time.</h1>
                <p>The Arcade Games Portal is a self-contained collection of five 3D browser games. No accounts, no ads, no installs and no server-side scoreboard. Everything you see is generated in code and everything you earn is stored on your device.</p>
                <div class="hero__actions">
                    <a class="btn btn--primary" href="explore.html">Explore games ${icons.arrow}</a>
                    <a class="btn btn--ghost" href="updates.html">Read the changelog</a>
                </div>
            </div>
            <div class="about-hero__panel">
                <div class="about-stat"><strong>5</strong><span>Original 3D games</span></div>
                <div class="about-stat"><strong>15</strong><span>Levels, sectors &amp; mazes</span></div>
                <div class="about-stat"><strong>0</strong><span>External game assets</span></div>
                <div class="about-stat"><strong>100%</strong><span>Local records</span></div>
            </div>
        </section>
        <div class="shell">
            <section class="section" id="tech" aria-labelledby="techTitle">
                <div class="section-head">
                    <div>
                        <span class="eyebrow">Technology</span>
                        <h2 id="techTitle">Three.js on the page, nothing hidden in the cloud.</h2>
                        <p>Each cabinet owns its scene, its loop and its scoring. The platform only supplies navigation, storage and a shared visual language.</p>
                    </div>
                </div>
                <div class="about-grid">
                    <article class="about-card">
                        <span class="about-card__icon">${icons.spark}</span>
                        <h2>Procedural 3D</h2>
                        <p>Buildings, islands, mazes, asteroids and gravity tunnels are built from primitives at runtime. No downloaded models and no image dependencies.</p>
                    </article>
                    <article class="about-card">
                        <span class="about-card__icon">${icons.trophy}</span>
                        <h2>Local-first records</h2>
                        <p>Best scores, best completion times, favorites and recent launches live in localStorage. Refresh, close the tab or restart the browser; they stay.</p>
                    </article>
                    <article class="about-card">
                        <span class="about-card__icon">${icons.gamepad}</span>
                        <h2>Built for thumbs</h2>
                        <p>Every cabinet has a complete touch layout and a responsive canvas. Gameplay pages lock scrolling and respect phone safe areas.</p>
                    </article>
                </div>
            </section>
            <section class="section">
                <div class="prose">
                    <span class="eyebrow">The idea</span>
                    <h2>Premium doesn't mean crowded.</h2>
                    <p>The collection is deliberately small. Neon Rush is a high-speed endless runner. Skybound is a floating-island platformer. Cyber Maze is a timed labyrinth. Asteroid Escape is a survival dodge game. Gravity Shift is a skill course with four floors. Each one has a distinct rhythm, a distinct palette and its own reason to return.</p>
                    <p>They share the same shell: a landing page that explains the game before you start, a start screen with the controls, a HUD that never hides the action, pause and resume, a proper end screen, a local best and a share message. The details differ; the contract does not.</p>
                    <h2>What happens on this device</h2>
                    <ul>
                        <li>Theme, favorites, recent launches and play counts are saved in localStorage.</li>
                        <li>Best scores and completion times are saved per game.</li>
                        <li>Sound is synthesized with Web Audio; it starts only after you interact with the page.</li>
                        <li>No gameplay data is sent anywhere.</li>
                    </ul>
                    <h2>Performance with a ceiling</h2>
                    <p>Scenes keep live world objects under two hundred, reuse geometry and materials, pool what respawns, cap pixel ratio on dense displays and dispose renderers when a page is left. Three.js is loaded only by gameplay pages, never by the homepage.</p>
                </div>
            </section>
        </div>`;

    /* Render -------------------------------------------------------------- */

    const renderers = {
        home,
        explore,
        categories: categoriesPage,
        favorites: favoritesPage,
        recent: recentPage,
        updates: updatesPage,
        about
    };

    const render = () => {
        if (!renderers[page]) return;
        content.innerHTML = renderers[page]();
        if (page === 'explore') {
            exploreResults();
        }
        if (page === 'updates') {
            renderUpdateList();
        }
        site.games.slice(); // keeps linters honest about the registry read
    };

    window.ArcadePages = {
        refresh: () => {
            if (page === 'favorites' || page === 'recent') {
                render();
            } else if (page === 'explore') {
                exploreResults();
            }
        },
        state
    };

    /* Page events --------------------------------------------------------- */

    document.addEventListener('click', (event) => {
        const random = event.target.closest('[data-random]');
        if (random) {
            event.preventDefault();
            const game = site.randomGame();
            if (!game) return;
            site.recordPlay(game.id);
            window.location.href = game.playUrl;
            return;
        }

        const clearRecent = event.target.closest('[data-clear-recent]');
        if (clearRecent) {
            site.clearRecent();
            site.toast('Recent history cleared');
            render();
            return;
        }

        const clearFilters = event.target.closest('[data-clear-filters]');
        if (clearFilters) {
            state.search = '';
            state.category = 'all';
            state.difficulty = 'all';
            state.favoritesOnly = false;
            state.sort = 'featured';
            const input = document.querySelector('[data-search]');
            if (input) input.value = '';
            syncUrl();
            exploreResults();
            return;
        }

        const searchClear = event.target.closest('[data-search-clear]');
        if (searchClear) {
            state.search = '';
            const input = document.querySelector('[data-search]');
            if (input) {
                input.value = '';
                input.focus();
            }
            syncUrl();
            exploreResults();
            return;
        }

        const categoryFilter = event.target.closest('[data-explore-category]');
        if (categoryFilter) {
            state.category = categoryFilter.getAttribute('data-explore-category');
            syncUrl();
            exploreResults();
            return;
        }

        const difficultyFilter = event.target.closest('[data-explore-difficulty]');
        if (difficultyFilter) {
            state.difficulty = difficultyFilter.getAttribute('data-explore-difficulty');
            syncUrl();
            exploreResults();
            return;
        }

        const favoritesFilter = event.target.closest('[data-explore-favorites]');
        if (favoritesFilter) {
            state.favoritesOnly = !state.favoritesOnly;
            syncUrl();
            exploreResults();
            return;
        }

        const view = event.target.closest('[data-view]');
        if (view) {
            state.view = view.getAttribute('data-view');
            syncUrl();
            exploreResults();
            return;
        }

        const categoryButton = event.target.closest('[data-category]');
        if (categoryButton) {
            const slug = categoryButton.getAttribute('data-category');
            const category = categories.find((item) => item.slug === slug);
            if (!category) return;
            const url = new URL(window.location.href);
            url.searchParams.set('category', slug);
            window.history.replaceState(null, '', url);
            document.querySelectorAll('[data-category]').forEach((button) => {
                button.setAttribute('aria-pressed', String(button === categoryButton));
            });
            const detail = document.getElementById('categoryDetail');
            if (detail) detail.innerHTML = categoryDetail(category);
            return;
        }

        const updateFilter = event.target.closest('[data-update-filter]');
        if (updateFilter) {
            state.updateCategory = updateFilter.getAttribute('data-update-filter');
            renderUpdateList();
        }
    });

    document.addEventListener('input', (event) => {
        if (!event.target.matches('[data-search]')) return;
        state.search = event.target.value;
        syncUrl();
        exploreResults();
    });

    document.addEventListener('change', (event) => {
        if (!event.target.matches('[data-sort]')) return;
        state.sort = event.target.value;
        syncUrl();
        exploreResults();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const input = document.querySelector('[data-search]');
        if (input && document.activeElement === input) {
            input.value = '';
            state.search = '';
            syncUrl();
            exploreResults();
        }
    });

    /* Boot ---------------------------------------------------------------- */

    readUrlState();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', render, { once: true });
    } else {
        render();
    }
})();
