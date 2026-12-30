/* ==========================================================================
   Arcade Games Portal — page renderers
   Home, Explore Games, Categories, Recent Development Updates and About.
   Each route is a real HTML file; this script fills the page content.
   ========================================================================== */

(() => {
    'use strict';

    const site = window.ArcadeSite;
    const content = document.getElementById('pageContent');
    if (!site || !content) return;

    const page = document.body.dataset.page || 'home';
    const games = site.games;
    const categories = site.categories;
    const updateCategories = Array.isArray(window.ARCADE_UPDATE_CATEGORIES) ? window.ARCADE_UPDATE_CATEGORIES : [];
    const updates = (Array.isArray(window.ARCADE_UPDATES) ? window.ARCADE_UPDATES : [])
        .filter((entry) => entry && entry.title && entry.date && updateCategories.includes(entry.category))
        .slice()
        .sort((first, second) => second.date.localeCompare(first.date))
        .slice(0, 5);
    const esc = site.escapeHtml;
    const icons = site.icons;

    const state = {
        search: '',
        category: 'all',
        difficulty: 'all',
        sort: 'featured',
        view: 'grid',
        updateCategory: 'all'
    };

    /* Shared helpers ------------------------------------------------------ */

    const isExternal = (href) => /^https?:\/\//i.test(String(href || ''));

    const extLink = (href, inner, cls = '') => {
        const external = isExternal(href);
        return `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${inner}${external ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a>`;
    };

    const ariaCurrent = (current) => (current ? ' aria-current="page"' : '');

    const pageHead = (eyebrow, title, copy, meta = '') => `
        <section class="page-head shell" aria-labelledby="pageTitle">
            <div class="page-head__copy">
                <p class="eyebrow">${esc(eyebrow)}</p>
                <h1 id="pageTitle">${title}</h1>
                <p class="page-head__lead">${copy}</p>
            </div>
            ${meta ? `<div class="page-head__meta">${meta}</div>` : ''}
        </section>`;

    const sectionHead = (eyebrow, id, title, copy = '', link = '') => `
        <div class="section-head">
            <div>
                <p class="eyebrow">${esc(eyebrow)}</p>
                <h2 id="${id}">${title}</h2>
                ${copy ? `<p class="section-head__copy">${copy}</p>` : ''}
            </div>
            ${link}
        </div>`;

    const emptyState = ({ icon = 'gamepad', title, copy, action = '' }) => `
        <div class="empty-state">
            <span class="empty-state__icon">${icons[icon] || icons.gamepad}</span>
            <h2>${esc(title)}</h2>
            <p>${esc(copy)}</p>
            ${action}
        </div>`;

    const playButton = (game, label, extra = '') => `<a class="btn btn--small ${extra}" href="${esc(game.playUrl)}" aria-label="Play ${esc(game.title)}">${esc(label)} ${icons.play}</a>`;

    const categoryTagClass = (category) => `tag tag--${String(category || '').toLowerCase().replace(/[^a-z]+/g, '-')}`;

    /* Home content -------------------------------------------------------- */

    const faq = [
        {
            q: 'What is Arcade Games Portal?',
            a: 'Arcade Games Portal is a free browser arcade with six original 3D games built with Three.js: Neon Rush, Skybound, Cyber Maze, Asteroid Escape, Gravity Shift and Snow Rally. It is a static website, so there is nothing to install and no account to create.'
        },
        {
            q: 'Are the games free to play?',
            a: 'Yes. All six games are free, with no ads, purchases or sign-ups. Open a game overview, press Play and the run starts in your browser.'
        },
        {
            q: 'Do I need an account or a download?',
            a: 'No. There are no accounts, logins or downloads. Best scores, best times, theme and sound preferences are stored locally in your browser using localStorage.'
        },
        {
            q: 'Which devices and browsers support the games?',
            a: 'The arcade runs in current desktop and mobile browsers with WebGL support, including Chrome, Edge, Firefox and Safari. Every game offers keyboard controls on desktop and on-screen touch controls on phones and tablets.'
        },
        {
            q: 'How do I control the games?',
            a: 'Each game overview lists its exact keys and touch layout. Neon Rush uses hold pads for steering, boosting and braking; Asteroid Escape adds a stick or drag; Skybound pairs a stick with a jump button; Cyber Maze uses a D-pad; Gravity Shift uses shift buttons; and Snow Rally drives with W, A, S, D or the arrow keys, Space for the handbrake and C for camera views. P or Esc pauses a run and M toggles sound.'
        },
        {
            q: 'Are my scores saved online?',
            a: 'No. There is no server-side scoreboard and no gameplay data is uploaded. Best scores and completion times stay in this browser, so clearing site data or switching device starts with a fresh record.'
        }
    ];

    const heroCard = (id, variant, eager = false) => {
        const game = site.gameById(id);
        if (!game) return '';
        return `
            <a class="hero-card hero-card--${variant}" href="${esc(game.url)}" data-game-accent="${esc(game.id)}" aria-label="Open the ${esc(game.title)} overview: ${esc(game.category)}">
                <img src="${esc(game.thumb)}" alt="${esc(game.thumbAlt)}" width="800" height="500" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
                <span class="hero-card__label"><strong>${esc(game.title)}</strong><small>${esc(game.category)}</small></span>
            </a>`;
    };

    const updatePreview = (entry) => `
        <article class="update-preview">
            <div class="update-preview__meta">
                <time datetime="${esc(entry.date)}">${esc(site.formatDate(entry.date))}</time>
                <span class="${categoryTagClass(entry.category)}">${esc(entry.category)}</span>
            </div>
            <h3>${esc(entry.title)}</h3>
            <p>${esc(entry.description)}</p>
        </article>`;

    const home = () => {
        const featured = games.filter((game) => game.featured).slice(0, 3);
        const newest = games.slice().sort((a, b) => b.added.localeCompare(a.added) || b.order - a.order).slice(0, 3);
        const popular = games.slice().sort((a, b) => site.playCount(b.id) - site.playCount(a.id) || a.order - b.order).slice(0, 3);
        const latest = updates.slice(0, 3);

        return `
        <section class="hero shell" aria-labelledby="heroTitle">
            <div class="hero__copy">
                <p class="eyebrow">Six original 3D browser games</p>
                <h1 id="heroTitle">Six 3D worlds.<br><em>One local arcade.</em></h1>
                <p class="hero__lead">Arcade Games Portal is a free browser arcade with six original Three.js games: Neon Rush, Skybound, Cyber Maze, Asteroid Escape, Gravity Shift and Snow Rally. Play instantly with a keyboard or touch screen — no downloads, no accounts, and every record stays on your device.</p>
                <div class="hero__actions">
                    <a class="btn btn--primary" href="explore.html">Explore Games ${icons.arrow}</a>
                    <a class="btn btn--ghost" href="Games/neon-rush/game.html" aria-label="Play Neon Rush now">Play Neon Rush ${icons.play}</a>
                </div>
                <p class="hero__random">New here? <button class="link-button" type="button" data-random>Try a random game</button></p>
                <ul class="hero__points">
                    <li>${icons.gamepad}<span>Keyboard + touch controls</span></li>
                    <li>${icons.trophy}<span>Records saved in your browser</span></li>
                    <li>${icons.bolt}<span>No installs or sign-up</span></li>
                </ul>
            </div>
            <div class="hero__stage" role="group" aria-label="Featured game artwork">
                ${heroCard('skybound', 'back')}
                ${heroCard('neon-rush', 'main', true)}
                ${heroCard('gravity-shift', 'side')}
            </div>
        </section>

        <div class="shell">
            <dl class="stats-strip" aria-label="Arcade at a glance">
                <div><dt>Original 3D games</dt><dd>${games.length}</dd></div>
                <div><dt>Levels, sectors &amp; stages</dt><dd>16</dd></div>
                <div><dt>Procedural scenes</dt><dd>3D</dd></div>
                <div><dt>Downloads or accounts</dt><dd>0</dd></div>
            </dl>

            <section class="section" aria-labelledby="featuredTitle">
                ${sectionHead('Featured games', 'featuredTitle', 'Three good places to start.', 'Different rhythms, same contract: a short run, a clear score and a reason to try again.', `<a class="link-arrow" href="explore.html">All six games ${icons.arrow}</a>`)}
                <div class="game-grid">${featured.map((game, index) => site.card(game, { eager: index === 0 })).join('')}</div>
            </section>

            <div class="home-columns">
                <section class="section" aria-labelledby="newestTitle">
                    ${sectionHead('Recently added', 'newestTitle', 'New to the collection.')}
                    <div class="row-list">${newest.map(site.row).join('')}</div>
                </section>
                <section class="section" aria-labelledby="popularTitle">
                    ${sectionHead('Popular on this device', 'popularTitle', 'What gets played here.')}
                    <div class="row-list">${popular.map(site.row).join('')}</div>
                    <p class="home-note">Ranked by runs started in this browser. Start a game to update the order.</p>
                </section>
            </div>

            <section class="section answer" aria-labelledby="aboutArcadeTitle">
                <div class="answer__copy">
                    <p class="eyebrow">What is Arcade Games Portal?</p>
                    <h2 id="aboutArcadeTitle">A self-contained 3D arcade that runs entirely in your browser.</h2>
                    <p>Arcade Games Portal is a static website that hosts six original 3D games. Every scene — the night city of Neon Rush, the floating islands of Skybound, the labyrinth of Cyber Maze, the asteroid field of Asteroid Escape, the gravity tunnel of Gravity Shift and the snowbound alpine circuit of Snow Rally — is assembled procedurally with Three.js when you press Play.</p>
                    <p>There is no backend, no ad network and no analytics. The platform is plain HTML, CSS and JavaScript, so the same files work on GitHub Pages and Vercel. Each game has its own overview page that explains the goal, controls and tips before you commit to a run.</p>
                    <a class="link-arrow" href="about.html">More about the platform and its developer ${icons.arrow}</a>
                </div>
                <ul class="feature-list">
                    <li>
                        <span class="feature-list__icon">${icons.layers}</span>
                        <div><h3>Play in the browser</h3><p>Six self-contained Three.js games built with vanilla JavaScript. No plugins, downloads or installs.</p></div>
                    </li>
                    <li>
                        <span class="feature-list__icon">${icons.gamepad}</span>
                        <div><h3>Keyboard and touch</h3><p>Arrow or WASD controls on desktop and on-screen touch controls on phones and tablets, with pause and mute built in.</p></div>
                    </li>
                    <li>
                        <span class="feature-list__icon">${icons.shield}</span>
                        <div><h3>Private by default</h3><p>No accounts, no ads, no tracking. Scores and preferences stay in your browser's local storage.</p></div>
                    </li>
                </ul>
            </section>

            <section class="section" aria-labelledby="updatesTitle">
                ${sectionHead('Recent Development Updates', 'updatesTitle', 'What changed in the arcade.', 'Only genuine, completed work — newest first, five entries at most.', `<a class="link-arrow" href="updates.html">All updates ${icons.arrow}</a>`)}
                <div class="update-grid">${latest.map(updatePreview).join('')}</div>
            </section>

            <section class="section faq" id="faq" aria-labelledby="faqTitle">
                <div class="section-head">
                    <div>
                        <p class="eyebrow">FAQ</p>
                        <h2 id="faqTitle">Questions, answered plainly.</h2>
                        <p class="section-head__copy">Facts about the platform, controls and where your records live.</p>
                    </div>
                </div>
                <div class="faq-list">
                    ${faq.map((item) => `<details class="faq-item"><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join('')}
                </div>
            </section>

            <section class="cta-band" aria-labelledby="ctaTitle">
                <div>
                    <p class="eyebrow">Ready when you are</p>
                    <h2 id="ctaTitle">Pick a cabinet. One more run.</h2>
                    <p>All six games open instantly, remember your best locally and never ask you to sign up.</p>
                </div>
                <div class="cta-band__actions">
                    <a class="btn btn--primary" href="explore.html">Explore Games ${icons.arrow}</a>
                    <a class="btn btn--ghost" href="categories.html">Browse by category</a>
                </div>
            </section>
        </div>`;
    };

    /* Explore ------------------------------------------------------------- */

    const readUrlState = () => {
        const params = new URLSearchParams(window.location.search);
        if (params.has('q')) state.search = (params.get('q') || '').slice(0, 80);
        if (params.has('category')) {
            const match = categories.find((category) => category.slug === params.get('category'));
            state.category = match ? match.name : 'all';
        }
        if (params.has('difficulty')) {
            const value = (params.get('difficulty') || '').toLowerCase();
            if (['easy', 'medium', 'hard'].includes(value)) state.difficulty = value;
        }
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
        if (state.sort !== 'featured') params.set('sort', state.sort);
        if (state.view !== 'grid') params.set('view', state.view);
        const search = params.toString();
        const next = `${window.location.pathname}${search ? `?${search}` : ''}`;
        if (next !== `${window.location.pathname}${window.location.search}`) {
            window.history.replaceState(null, '', next);
        }
    };

    const difficultyValue = (game) => String(game.difficultyLabel || '').toLowerCase();
    const categoryCount = (name) => games.filter((game) => game.category === name).length;
    const difficultyCount = (value) => games.filter((game) => difficultyValue(game) === value).length;

    const exploreToolbar = () => `
        <div class="toolbar shell">
            <div class="toolbar__top">
                <label class="search-field">
                    <span class="sr-only">Search games</span>
                    ${icons.search}
                    <input type="search" data-search placeholder="Search games, genres or ideas…" value="${esc(state.search)}" autocomplete="off" maxlength="80" spellcheck="false">
                    <button class="search-field__clear" type="button" data-search-clear aria-label="Clear search" ${state.search ? '' : 'hidden'}>${icons.close}</button>
                </label>
                <label class="sort-field">
                    <span>Sort</span>
                    <select data-sort>
                        <option value="featured"${state.sort === 'featured' ? ' selected' : ''}>Featured</option>
                        <option value="title"${state.sort === 'title' ? ' selected' : ''}>A–Z</option>
                        <option value="difficulty"${state.sort === 'difficulty' ? ' selected' : ''}>Easiest first</option>
                        <option value="newest"${state.sort === 'newest' ? ' selected' : ''}>Newest first</option>
                    </select>
                </label>
            </div>
            <div class="filter-row" role="group" aria-label="Filter by category">
                <span class="filter-row__label" aria-hidden="true">Genre</span>
                <button class="filter-chip" type="button" data-explore-category="all" aria-pressed="${state.category === 'all'}">All <span class="filter-chip__count">${games.length}</span></button>
                ${categories.map((category) => `<button class="filter-chip" type="button" data-explore-category="${esc(category.name)}" aria-pressed="${state.category === category.name}">${esc(category.name)} <span class="filter-chip__count">${categoryCount(category.name)}</span></button>`).join('')}
            </div>
            <div class="filter-row" role="group" aria-label="Filter by difficulty">
                <span class="filter-row__label" aria-hidden="true">Difficulty</span>
                <button class="filter-chip" type="button" data-explore-difficulty="all" aria-pressed="${state.difficulty === 'all'}">Any</button>
                ${['easy', 'medium', 'hard'].map((level) => `<button class="filter-chip" type="button" data-explore-difficulty="${level}" aria-pressed="${state.difficulty === level}">${level[0].toUpperCase()}${level.slice(1)} <span class="filter-chip__count">${difficultyCount(level)}</span></button>`).join('')}
            </div>
            <div class="toolbar__bottom">
                <p class="result-line" data-result-line aria-live="polite"></p>
                <div class="view-toggle" role="group" aria-label="Result layout">
                    <button type="button" data-view="grid" aria-pressed="${state.view === 'grid'}" aria-label="Grid view" title="Grid view">${icons.grid}</button>
                    <button type="button" data-view="list" aria-pressed="${state.view === 'list'}" aria-label="List view" title="List view">${icons.list}</button>
                </div>
            </div>
        </div>`;

    const filteredGames = () => {
        const term = state.search.trim().toLowerCase();
        const list = games.filter((game) => {
            if (state.category !== 'all' && game.category !== state.category) return false;
            if (state.difficulty !== 'all' && difficultyValue(game) !== state.difficulty) return false;
            if (term) {
                const haystack = [game.title, game.description, game.category, game.difficultyLabel, game.controls, ...(game.tags || [])].join(' ').toLowerCase();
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
                    return second.order - first.order;
                case 'featured':
                default:
                    return first.order - second.order;
            }
        });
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
        const searchClear = document.querySelector('[data-search-clear]');
        if (searchClear) searchClear.hidden = !state.search;
        const input = document.querySelector('[data-search]');
        if (input && input.value !== state.search) input.value = state.search;
        const sort = document.querySelector('[data-sort]');
        if (sort && sort.value !== state.sort) sort.value = state.sort;
    };

    const exploreResults = () => {
        const list = filteredGames();
        const resultLine = document.querySelector('[data-result-line]');
        if (resultLine) {
            const noun = list.length === 1 ? 'game' : 'games';
            resultLine.innerHTML = `<strong>${list.length} ${noun}</strong> of ${games.length} match your filters.`;
        }
        const container = document.getElementById('exploreResults');
        if (!container) return;
        if (!list.length) {
            container.innerHTML = emptyState({
                icon: 'search',
                title: 'No games match that combination.',
                copy: 'Try a broader search term, another genre or a different difficulty.',
                action: '<button class="btn btn--small" type="button" data-clear-filters>Clear filters</button>'
            });
        } else {
            container.innerHTML = `<div class="game-grid${state.view === 'list' ? ' is-list' : ''}">${list.map((game) => site.card(game, { level: 2 })).join('')}</div>`;
        }
        syncExploreControls();
    };

    const explore = () => `
        ${pageHead('Explore Games', 'Find your next <em>world.</em>', `Search and filter all ${games.length} original 3D games. Every card opens a full overview with the goal, controls, tips and your local best before you play.`, `<span class="chip chip--accent">${games.length} games</span><span class="chip">Free · no sign-up</span>`)}
        ${exploreToolbar()}
        <div class="results shell" id="exploreResults"></div>`;

    /* Categories ---------------------------------------------------------- */

    const categoryGames = (category) => games.filter((game) => game.category === category.name);

    const selectedCategory = () => {
        const query = new URLSearchParams(window.location.search).get('category');
        return categories.find((category) => category.slug === query) || categories[0];
    };

    const categoryDetailCard = (category, game, index) => `
        <div class="category-detail" data-game-accent="${esc(game.id)}">
            <div class="category-detail__copy">
                <p class="eyebrow">${index === 0 ? 'Selected category' : `${esc(category.name)} · also on this shelf`}</p>
                <h2>${esc(game.title)}</h2>
                <p class="category-detail__blurb">${esc(category.blurb)}</p>
                <p>${esc(game.description)}</p>
                <ul class="fact-chips" aria-label="Game facts">
                    <li class="chip">${esc(game.category)}</li>
                    <li class="chip">${esc(game.players)}</li>
                    <li class="chip">${esc(game.controls)}</li>
                    <li class="chip">${esc(game.difficultyLabel)}</li>
                    <li class="chip">${esc(game.stat?.label || 'Best')}: ${esc(site.bestText(game))}</li>
                </ul>
                <div class="category-detail__actions">
                    <a class="btn btn--primary" href="${esc(game.url)}">Open ${esc(game.title)} overview ${icons.arrow}</a>
                    ${playButton(game, 'Play now', 'btn--ghost')}
                </div>
            </div>
            <div class="category-detail__game">${site.card(game)}</div>
        </div>`;

    const categoryDetail = (category) => {
        const list = categoryGames(category);
        if (!list.length) {
            return emptyState({ title: 'This category is empty.', copy: 'Explore the full collection instead.', action: '<a class="btn btn--small" href="explore.html">Explore Games</a>' });
        }
        return list.map((game, index) => categoryDetailCard(category, game, index)).join('');
    };

    const categoriesPage = () => {
        const active = selectedCategory();
        return `
            ${pageHead('Categories', 'Five genres. <em>Six worlds.</em>', 'Each game lives on a genre shelf, and the Racing &amp; Running shelf holds two. Pick a category to see its games, the key facts and a direct route to the overview or straight into play.', `<span class="chip">${categories.length} categories</span><span class="chip">${games.length} games</span>`)}
            <div class="shell">
                <div class="category-grid" role="group" aria-label="Game categories">
                    ${categories.map((category) => {
                        const game = categoryGames(category)[0];
                        return `<button class="category-card" type="button" data-category="${esc(category.slug)}" data-game-accent="${esc(game?.id || 'default')}" aria-pressed="${category.slug === active.slug}">
                            <span class="category-card__icon">${icons[category.icon] || icons.gamepad}</span>
                            <span class="category-card__count">${categoryCount(category.name)} game${categoryCount(category.name) === 1 ? '' : 's'}</span>
                            <span class="category-card__name">${esc(category.name)}</span>
                            <span class="category-card__blurb">${esc(category.blurb)}</span>
                        </button>`;
                    }).join('')}
                </div>
                <div id="categoryDetail" aria-live="polite">${categoryDetail(active)}</div>
            </div>`;
    };

    /* Updates ------------------------------------------------------------- */

    const visibleUpdates = () => (state.updateCategory === 'all'
        ? updates
        : updates.filter((entry) => entry.category === state.updateCategory));

    const updateEntryMarkup = (entry) => `
        <article class="log-entry">
            <div class="log-entry__aside">
                <time class="log-entry__date" datetime="${esc(entry.date)}">${esc(site.formatDate(entry.date))}</time>
                <span class="${categoryTagClass(entry.category)}">${esc(entry.category)}</span>
            </div>
            <div class="log-entry__body">
                <h2>${esc(entry.title)}</h2>
                <p>${esc(entry.description)}</p>
                ${Array.isArray(entry.games) && entry.games.length ? `<div class="log-entry__games">${entry.games.map((id) => {
                    const game = site.gameById(id);
                    return game ? `<a class="chip chip--link" href="${esc(game.url)}">${esc(game.title)} ${icons.arrow}</a>` : '';
                }).join('')}</div>` : ''}
            </div>
        </article>`;

    const renderUpdateList = () => {
        const list = visibleUpdates();
        const container = document.getElementById('changelog');
        if (!container) return;
        container.innerHTML = list.length
            ? list.map(updateEntryMarkup).join('')
            : emptyState({ icon: 'spark', title: 'Nothing in this category yet.', copy: 'Switch back to All updates to see the latest completed work.' });
        document.querySelectorAll('[data-update-filter]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-update-filter') === state.updateCategory));
        });
    };

    const updatesPage = () => `
        ${pageHead('Recent Development Updates', 'Recent development <em>updates.</em>', 'Only completed work on Arcade Games Portal, newest first. The five latest entries are shown here, each tagged UI, Performance, Security, Games or Features.', `<span class="chip chip--accent">${updates.length} latest entries</span>`)}
        <div class="shell">
            <div class="updates-toolbar" role="group" aria-label="Filter updates by category">
                <button class="filter-chip" type="button" data-update-filter="all" aria-pressed="${state.updateCategory === 'all'}">All <span class="filter-chip__count">${updates.length}</span></button>
                ${updateCategories.map((category) => {
                    const count = updates.filter((entry) => entry.category === category).length;
                    return `<button class="filter-chip" type="button" data-update-filter="${esc(category)}" aria-pressed="${state.updateCategory === category}">${esc(category)} <span class="filter-chip__count">${count}</span></button>`;
                }).join('')}
            </div>
            <div class="changelog" id="changelog">${visibleUpdates().map(updateEntryMarkup).join('')}</div>
            <p class="updates-note">This log lists only completed, verifiable work. Planned or speculative features are not published here. For the full story of the platform, read <a href="about.html">About</a>.</p>
        </div>`;

    /* About --------------------------------------------------------------- */

    const skills = [
        {
            title: 'Languages',
            blurb: 'Core languages used for coursework, automation and web projects.',
            items: [
                { name: 'Python', icon: 'python' }, { name: 'JavaScript', icon: 'javascript' }, { name: 'C', icon: 'c' },
                { name: 'C++', icon: 'cplusplus' }, { name: 'C#', icon: 'csharp' }, { name: 'PHP', icon: 'php' },
                { name: 'SQL', mono: 'SQL' }
            ]
        },
        {
            title: 'Web & frontend',
            blurb: 'Interfaces, layout and interactive 3D built for the browser.',
            items: [
                { name: 'HTML5', icon: 'html5' }, { name: 'CSS3', icon: 'css3' }, { name: 'React', icon: 'react' },
                { name: 'Next.js', icon: 'nextjs' }, { name: 'Bootstrap', icon: 'bootstrap' }, { name: 'jQuery', icon: 'jquery' },
                { name: 'Three.js', icon: 'threejs' }
            ]
        },
        {
            title: 'Backend & APIs',
            blurb: 'Services, integrations and AI features wired into real products.',
            items: [
                { name: 'Flask', icon: 'flask' }, { name: 'REST APIs', mono: 'API' }, { name: 'LLM APIs', mono: 'LLM' }
            ]
        },
        {
            title: 'Data & automation',
            blurb: 'Cleaning messy datasets and scripting the repeatable parts of a workflow.',
            items: [
                { name: 'pandas', icon: 'pandas' }, { name: 'NumPy', icon: 'numpy' }, { name: 'Selenium', icon: 'selenium' },
                { name: 'Tkinter', mono: 'TK' }, { name: 'Jupyter', icon: 'jupyter' }
            ]
        },
        {
            title: 'AI & machine learning',
            blurb: 'Deep learning coursework and reproducible model experiments.',
            items: [
                { name: 'PyTorch', icon: 'pytorch' }, { name: 'TensorFlow', icon: 'tensorflow' }, { name: 'Keras', icon: 'keras' },
                { name: 'scikit-learn', icon: 'scikitlearn' }
            ]
        },
        {
            title: 'Tools & platforms',
            blurb: 'Everyday editors, version control and deployment.',
            items: [
                { name: 'Git', icon: 'git' }, { name: 'GitHub', icon: 'github' }, { name: 'VS Code', icon: 'vscode' },
                { name: 'PyCharm', icon: 'pycharm' }, { name: 'Visual Studio', icon: 'visualstudio' }, { name: 'Vercel', icon: 'vercel' }
            ]
        }
    ];

    const journey = [
        { period: 'Ongoing', title: 'Freelance Developer', org: 'Fiverr', copy: 'Automation and data-cleaning pipelines, AI-integrated web apps, prompt engineering, and PCB/Arduino/ESP32 design for clients.' },
        { period: 'Sep – Oct 2026', title: 'Front End Development Intern', org: 'WebEra Solutions PK', copy: 'Six-week front-end internship; the 3D Ocean Explorer project was built as the internship assignment.' },
        { period: 'Jun – Aug 2025', title: 'Junior Web Developer Intern', org: 'Shalimar Group of Companies', copy: 'Production web work with HTML, CSS, Bootstrap, JavaScript, jQuery and PHP.' },
        { period: '2023 – 2027', title: 'BS Computer Science', org: 'FAST NUCES', copy: 'Coursework includes Data Science and Deep Learning for Perception (Fall 2026).' }
    ];

    const certifications = [
        { name: 'Generative AI Mastermind', issuer: 'OutSkill', date: 'Dec 2025', href: 'https://github.com/hamzza07x/Certificates/blob/main/Generative%20Ai%20Mastermind.pdf' },
        { name: 'Intro to Front-End Development', issuer: 'Microsoft Learn Student Ambassadors', date: 'Jan 2024', href: 'https://github.com/hamzza07x/Certificates/blob/main/INTRO%20TO%20FRONT-END%20DEVELOPMENT.pdf' },
        { name: 'Past, Present & Future with Data', issuer: 'Microsoft Learn Student Ambassadors · FAST NUCES', date: 'Nov 2023', href: 'https://github.com/hamzza07x/Certificates/blob/main/PAST%20PRESENT%20%26%20FUTURE%20WITH%20DATA.pdf' }
    ];

    const projects = [
        {
            title: 'Arcade Games Portal',
            image: 'assets/projects/arcade.webp',
            alt: 'Arcade Games Portal home page with the Neon Rush hero artwork, intro and arcade stats',
            desc: 'A six-game 3D browser arcade built with Three.js and vanilla JavaScript. Static-hosted, responsive and backed by local records instead of accounts.',
            tags: ['HTML', 'CSS', 'JavaScript', 'Three.js'],
            links: [
                { label: 'Live site', href: 'https://arcade-game-hub-coral.vercel.app/' },
                { label: 'Source', href: 'https://github.com/hamzza07x/Arcade-Games-Portal-Animated-Front-End-Game-Hub' }
            ]
        },
        {
            title: 'VaultPay',
            image: 'assets/projects/vaultpay.webp',
            alt: 'VaultPay liquid-glass digital wallet dashboard with balance cards and charts',
            desc: 'A frontend-only liquid-glass digital wallet demo with dark and light themes, analytics, transfers and payment methods. Every money flow is simulated in the browser with sample data — no real money, bank connection, authentication or encryption.',
            tags: ['HTML', 'CSS', 'JavaScript', 'Chart.js'],
            links: [
                { label: 'Live demo', href: 'https://vaultpay-ashen.vercel.app/' },
                { label: 'Source', href: 'https://github.com/hamzza07x/VaultPay' }
            ]
        },
        {
            title: 'Ocean Explorer',
            image: 'assets/projects/ocean-explorer.webp',
            alt: 'Ocean Explorer 3D underwater scene with marine life and exploration interface',
            desc: 'An interactive 3D underwater exploration app built with React and React Three Fiber as a WebEra Solutions PK internship assignment. Explore ocean zones, inspect marine life and log discoveries in a Dive Journal.',
            tags: ['React', 'Three.js', 'React Three Fiber'],
            links: [
                { label: 'Live demo', href: 'https://ocean-explorer-zeta.vercel.app/' },
                { label: 'Source', href: 'https://github.com/hamzza07x/Ocean-Explorer' }
            ]
        },
        {
            title: 'NetInfo — Real-Time Network Dashboard',
            image: 'assets/projects/netinfo.webp',
            alt: 'NetInfo dashboard showing IP address, network configuration and browser information cards',
            desc: 'A glassmorphic web app that displays your IP address, network configuration, location details and browser information in real time.',
            tags: ['HTML', 'CSS', 'JavaScript'],
            links: [
                { label: 'Live demo', href: 'https://net-info-real-time-network-configur.vercel.app/' },
                { label: 'Source', href: 'https://github.com/hamzza07x/NetInfo---Real-Time-Network-Configuration-Dashboard' }
            ]
        },
        {
            title: 'Honest Benchmarks',
            image: 'assets/projects/honest-benchmarks.webp',
            alt: 'Honest Benchmarks repository card: four silent bugs that skew deep learning results',
            wide: true,
            desc: 'Four silent bugs that skew deep learning results — YOLOv8 vs Faster R-CNN input size and score thresholds, “frozen” BatchNorm, RNN padding and float32 underflow — with eight reproducible PyTorch checks.',
            tags: ['Python', 'PyTorch', 'Jupyter'],
            links: [
                { label: 'Repository', href: 'https://github.com/hamzza07x/honest-benchmarks' }
            ]
        },
        {
            title: 'Home Credit Default Risk Pipeline',
            image: 'assets/projects/home-credit-dashboard.webp',
            alt: 'Home Credit Default Risk repository card: leak-free end-to-end machine learning pipeline',
            wide: true,
            desc: 'An end-to-end credit-risk project on 307,511 Home Credit loan applications: missingness audits and cleaning, feature engineering, regularized logistic models, tree ensembles, threshold tuning, calibration, SHAP explainability and a reproducible report.',
            tags: ['Python', 'pandas', 'scikit-learn', 'Jupyter'],
            links: [
                { label: 'Repository', href: 'https://github.com/hamzza07x/Home-Credit-Default-Risk---Leak-Free-End-to-End-Machine-Learning-Pipeline' }
            ]
        }
    ];

    const socials = [
        { name: 'Portfolio', handle: 'hamzza07x-portfollio.vercel.app', href: 'https://hamzza07x-portfollio.vercel.app/', icon: null, glyph: 'globe' },
        { name: 'GitHub', handle: '@hamzza07x', href: 'https://github.com/hamzza07x', icon: 'assets/social/github.svg' },
        { name: 'LinkedIn', handle: 'Muhammad Hamza', href: 'https://www.linkedin.com/in/muhammad-hamza-b254a0292/', icon: 'assets/social/linkedin.svg' },
        { name: 'LeetCode', handle: 'hamzza07x', href: 'https://leetcode.com/u/hamzza07x/', icon: 'assets/social/leetcode.svg' },
        { name: 'Fiverr', handle: 'ham_zza', href: 'https://www.fiverr.com/ham_zza', icon: 'assets/social/fiverr.svg' },
        { name: 'Instagram', handle: '@hamzza07x', href: 'https://www.instagram.com/hamzza07x', icon: 'assets/social/instagram.svg' },
        { name: 'Facebook', handle: 'Muhammad Hamza', href: 'https://www.facebook.com/share/1H1hHQmW4A/', icon: 'assets/social/facebook.svg' },
        { name: 'Email', handle: 'hamzza07xpro@gmail.com', href: 'mailto:hamzza07xpro@gmail.com', icon: 'assets/social/gmail.svg' }
    ];

    const skillItem = (item) => {
        const glyph = item.icon
            ? `<img src="assets/tech/${esc(item.icon)}.svg" alt="" width="26" height="26" loading="lazy" decoding="async">`
            : `<span class="skill-mono" aria-hidden="true">${esc(item.mono || item.name.slice(0, 2).toUpperCase())}</span>`;
        return `<li>${glyph}<span>${esc(item.name)}</span></li>`;
    };

    const projectCard = (project) => `
        <article class="project-card">
            <div class="project-card__media${project.wide ? ' project-card__media--wide' : ''}">
                <img src="${esc(project.image)}" alt="${esc(project.alt)}" width="800" height="${project.wide ? '400' : '500'}" loading="lazy" decoding="async">
            </div>
            <div class="project-card__body">
                <h3>${esc(project.title)}</h3>
                <p>${esc(project.desc)}</p>
                <ul class="tag-list" aria-label="Technologies used">
                    ${project.tags.map((tag) => `<li>${esc(tag)}</li>`).join('')}
                </ul>
                <div class="project-card__links">
                    ${project.links.map((link) => extLink(link.href, `${esc(link.label)} ${isExternal(link.href) ? icons.external : icons.arrow}`, 'project-link')).join('')}
                </div>
            </div>
        </article>`;

    const about = () => `
        <section class="about-hero shell" aria-labelledby="aboutTitle">
            <div class="about-hero__copy">
                <p class="eyebrow">About Arcade Games Portal</p>
                <h1 id="aboutTitle">A small arcade, built by <em>one developer.</em></h1>
                <p class="about-hero__lead">Arcade Games Portal is a self-contained collection of six original 3D browser games, built and maintained by Muhammad Hamza. No accounts, no ads, no installs — every scene is generated in code and every record stays on your device.</p>
                <div class="hero__actions">
                    <a class="btn btn--primary" href="explore.html">Explore Games ${icons.arrow}</a>
                    <a class="btn btn--ghost" href="#developer">Meet the developer</a>
                </div>
            </div>
            <dl class="about-hero__panel" aria-label="Platform facts">
                <div><dt>Original 3D games</dt><dd>5</dd></div>
                <div><dt>Levels, sectors &amp; tunnels</dt><dd>15</dd></div>
                <div><dt>Records stored locally</dt><dd>100%</dd></div>
                <div><dt>Accounts or downloads</dt><dd>0</dd></div>
            </dl>
        </section>

        <div class="shell">
            <section class="section" id="platform" aria-labelledby="platformTitle">
                ${sectionHead('The platform', 'platformTitle', 'How the arcade works.', 'Six deliberately different games that share one contract: an overview page, a start screen with controls, a clear HUD, pause and resume, a proper end screen, a local best and a share action.')}
                <div class="about-grid">
                    <article class="about-card">
                        <span class="about-card__icon">${icons.layers}</span>
                        <h3>Static and framework-free</h3>
                        <p>The platform is plain HTML, CSS and JavaScript with no build step and no runtime dependencies beyond the games themselves. The same files deploy to GitHub Pages or Vercel.</p>
                    </article>
                    <article class="about-card">
                        <span class="about-card__icon">${icons.bolt}</span>
                        <h3>Three.js only where it is needed</h3>
                        <p>Home, Explore, Categories, Updates and About never download the 3D engine. Each game loads Three.js and its own scene module only when the gameplay page opens.</p>
                    </article>
                    <article class="about-card">
                        <span class="about-card__icon">${icons.shield}</span>
                        <h3>Local-first by design</h3>
                        <p>Theme, sound, play counts and best scores live in <code>localStorage</code> under names such as <code>arcade-theme</code> and <code>arcade-best-*</code>. There are no cookies, no analytics and no score server.</p>
                    </article>
                    <article class="about-card">
                        <span class="about-card__icon">${icons.gamepad}</span>
                        <h3>Accessible and touch-ready</h3>
                        <p>Semantic landmarks, a skip link, visible focus rings, labelled controls, reduced-motion support and on-screen touch controls for every game are part of the shared shell.</p>
                    </article>
                </div>
            </section>

            <section class="section developer" id="developer" aria-labelledby="developerTitle">
                <div class="developer__card">
                    <div class="developer__photo">
                        <img src="assets/brand/muhammad-hamza.webp" alt="Portrait of Muhammad Hamza" width="240" height="240" loading="lazy" decoding="async">
                    </div>
                    <div class="developer__copy">
                        <p class="eyebrow">About the developer</p>
                        <h2 id="developerTitle">Muhammad Hamza</h2>
                        <p class="developer__role">Self-taught full-stack developer · CS student at FAST NUCES · Sargodha, Pakistan</p>
                        <p>Muhammad Hamza is a self-taught full-stack developer and computer science student at FAST NUCES (2023–2027). He works as a freelance developer on Fiverr, building Python automation and data-cleaning pipelines, AI-integrated web applications and PCB/Arduino/ESP32 designs, while taking coursework in data science and deep learning.</p>
                        <p>He has worked as a Junior Web Developer Intern at Shalimar Group of Companies (Jun–Aug 2025) and as a Front End Development Intern at WebEra Solutions PK (Sep–Oct 2026). Arcade Games Portal, VaultPay and Ocean Explorer are among his public projects.</p>
                        <div class="developer__actions">
                            ${extLink('https://hamzza07x-portfollio.vercel.app/', `Portfolio ${icons.external}`, 'btn btn--small btn--primary')}
                            ${extLink('https://github.com/hamzza07x', `GitHub ${icons.external}`, 'btn btn--small btn--ghost')}
                        </div>
                    </div>
                </div>
                <ul class="social-grid" aria-label="Verified profiles and contact links">
                    ${socials.map((social) => {
                        const glyph = social.icon
                            ? `<img src="${esc(social.icon)}" alt="" width="20" height="20" loading="lazy" decoding="async">`
                            : `<span class="social-link__glyph">${icons[social.glyph] || icons.globe}</span>`;
                        const external = isExternal(social.href);
                        return `<li>${extLink(social.href, `<span class="social-link__tile">${glyph}</span><span class="social-link__text"><strong>${esc(social.name)}</strong><small>${esc(social.handle)}</small></span>`, 'social-link')}</li>`;
                    }).join('')}
                </ul>
            </section>

            <section class="section" id="skills" aria-labelledby="skillsTitle">
                ${sectionHead('Technical skills', 'skillsTitle', 'What I work with.', 'Grouped by how the tools are used, with the original technology logos where they exist and labelled monograms for APIs and other concepts that do not have one.')}
                <div class="skills-grid">
                    ${skills.map((group) => `
                        <article class="skill-card">
                            <h3>${esc(group.title)}</h3>
                            <p>${esc(group.blurb)}</p>
                            <ul class="skill-list">${group.items.map(skillItem).join('')}</ul>
                        </article>`).join('')}
                </div>
            </section>

            <section class="section" id="journey" aria-labelledby="journeyTitle">
                ${sectionHead('Experience & education', 'journeyTitle', 'The road so far.', 'Verified roles, coursework and certifications.')}
                <div class="journey-grid">
                    <ol class="timeline">
                        ${journey.map((item) => `
                            <li class="timeline__item">
                                <span class="timeline__period">${esc(item.period)}</span>
                                <h3>${esc(item.title)}</h3>
                                <p class="timeline__org">${esc(item.org)}</p>
                                <p>${esc(item.copy)}</p>
                            </li>`).join('')}
                    </ol>
                    <aside class="cert-card" aria-labelledby="certTitle">
                        <h3 id="certTitle">Certifications</h3>
                        <ul>
                            ${certifications.map((cert) => `
                                <li>
                                    <p class="cert-card__name">${esc(cert.name)}</p>
                                    <p class="cert-card__meta">${esc(cert.issuer)} · ${esc(cert.date)}</p>
                                    ${extLink(cert.href, `View certificate ${icons.external}`, 'project-link')}
                                </li>`).join('')}
                        </ul>
                    </aside>
                </div>
            </section>

            <section class="section" id="projects" aria-labelledby="projectsTitle">
                ${sectionHead('Selected projects', 'projectsTitle', 'Things built and shipped.', 'A selection of public web and machine learning projects with their live sites, repositories and original screenshots.', `<a class="link-arrow" href="https://github.com/hamzza07x?tab=repositories" target="_blank" rel="noopener noreferrer">All repositories ${icons.arrow}<span class="sr-only"> (opens in a new tab)</span></a>`)}
                <div class="project-grid">${projects.map(projectCard).join('')}</div>
            </section>

            <section class="section contact" id="contact" aria-labelledby="contactTitle">
                <div class="contact__copy">
                    <p class="eyebrow">Contact &amp; collaboration</p>
                    <h2 id="contactTitle">Got a project, a role or an idea?</h2>
                    <p>Muhammad Hamza is open to freelance work, remote entry-level roles in Python, web or automation, and collaboration opportunities. Email is the most direct way to get in touch.</p>
                    <div class="contact__actions">
                        ${extLink('mailto:hamzza07xpro@gmail.com', `${icons.mail} hamzza07xpro@gmail.com`, 'btn btn--primary')}
                        ${extLink('https://www.fiverr.com/ham_zza', `Hire on Fiverr ${icons.external}`, 'btn btn--ghost')}
                        ${extLink('https://www.linkedin.com/in/muhammad-hamza-b254a0292/', `LinkedIn ${icons.external}`, 'btn btn--ghost')}
                    </div>
                </div>
            </section>
        </div>`;

    /* Render -------------------------------------------------------------- */

    const renderers = {
        home,
        explore,
        categories: categoriesPage,
        updates: updatesPage,
        about
    };

    const render = () => {
        if (!renderers[page]) return;
        content.innerHTML = renderers[page]();
        if (page === 'explore') exploreResults();
    };

    window.ArcadePages = {
        refresh: () => {
            if (page === 'explore') exploreResults();
        },
        state
    };

    /* Page events --------------------------------------------------------- */

    const setSearch = (value, { focus = false } = {}) => {
        state.search = String(value || '').slice(0, 80);
        const input = document.querySelector('[data-search]');
        if (input) {
            input.value = state.search;
            if (focus) input.focus();
        }
        syncUrl();
        exploreResults();
    };

    document.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        if (target.closest('[data-random]')) {
            event.preventDefault();
            const game = site.randomGame();
            if (!game) return;
            window.location.href = game.playUrl;
            return;
        }

        if (target.closest('[data-clear-filters]')) {
            state.search = '';
            state.category = 'all';
            state.difficulty = 'all';
            state.sort = 'featured';
            syncUrl();
            exploreResults();
            return;
        }

        if (target.closest('[data-search-clear]')) {
            setSearch('', { focus: true });
            return;
        }

        const categoryFilter = target.closest('[data-explore-category]');
        if (categoryFilter) {
            state.category = categoryFilter.getAttribute('data-explore-category') || 'all';
            syncUrl();
            exploreResults();
            return;
        }

        const difficultyFilter = target.closest('[data-explore-difficulty]');
        if (difficultyFilter) {
            state.difficulty = difficultyFilter.getAttribute('data-explore-difficulty') || 'all';
            syncUrl();
            exploreResults();
            return;
        }

        const view = target.closest('[data-view]');
        if (view) {
            state.view = view.getAttribute('data-view') === 'list' ? 'list' : 'grid';
            syncUrl();
            exploreResults();
            return;
        }

        const categoryButton = target.closest('[data-category]');
        if (categoryButton) {
            const slug = categoryButton.getAttribute('data-category');
            const category = categories.find((item) => item.slug === slug);
            if (!category) return;
            const url = new URL(window.location.href);
            url.searchParams.set('category', category.slug);
            window.history.replaceState(null, '', url);
            document.querySelectorAll('[data-category]').forEach((button) => {
                button.setAttribute('aria-pressed', String(button === categoryButton));
            });
            const detail = document.getElementById('categoryDetail');
            if (detail) detail.innerHTML = categoryDetail(category);
            return;
        }

        const updateFilter = target.closest('[data-update-filter]');
        if (updateFilter) {
            const value = updateFilter.getAttribute('data-update-filter');
            state.updateCategory = value === 'all' || updateCategories.includes(value) ? value : 'all';
            renderUpdateList();
        }
    });

    document.addEventListener('input', (event) => {
        if (!(event.target instanceof Element) || !event.target.matches('[data-search]')) return;
        state.search = event.target.value.slice(0, 80);
        syncUrl();
        exploreResults();
    });

    document.addEventListener('change', (event) => {
        if (!(event.target instanceof Element) || !event.target.matches('[data-sort]')) return;
        const value = event.target.value;
        state.sort = ['featured', 'title', 'difficulty', 'newest'].includes(value) ? value : 'featured';
        syncUrl();
        exploreResults();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const input = document.querySelector('[data-search]');
        if (input && document.activeElement === input && state.search) {
            event.preventDefault();
            setSearch('', { focus: true });
        }
    });

    /* Boot ---------------------------------------------------------------- */

    readUrlState();
    if (document.readyState === 'complete') {
        render();
    } else {
        document.addEventListener('DOMContentLoaded', render, { once: true });
    }
})();
