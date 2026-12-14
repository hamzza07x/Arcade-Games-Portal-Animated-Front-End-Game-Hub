/* ==========================================================================
   Arcade Games Portal — bespoke game card artwork
   Each thumbnail is a small inline SVG scene. No image requests, no
   repeated stock art, no generic card template.
   ========================================================================== */

(() => {
    'use strict';

    const svg = (inner) => `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;

    const grid = (id, color, opacity = .09, size = 20) => `
        <pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
            <path d="M${size} 0H0v${size}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="1"/>
        </pattern>`;

    const snake = svg(`
        <defs>
            <linearGradient id="snake-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#173528"/>
                <stop offset=".6" stop-color="#0d2118"/>
                <stop offset="1" stop-color="#08160f"/>
            </linearGradient>
            <linearGradient id="snake-body" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stop-color="#4fbe78"/>
                <stop offset="1" stop-color="#b9f3c9"/>
            </linearGradient>
            ${grid('snake-grid', '#7be3a4', .1, 20)}
            <filter id="snake-shadow" x="-30%" y="-30%" width="160%" height="180%">
                <feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#000" flood-opacity=".5"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#snake-bg)"/>
        <rect width="400" height="240" fill="url(#snake-grid)"/>
        <circle cx="326" cy="52" r="105" fill="#6cdb98" opacity=".07"/>
        <path d="M44 178h90a22 22 0 0 0 22-22v-34a22 22 0 0 1 22-22h58" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 8)" filter="url(#snake-shadow)"/>
        <path d="M44 178h90a22 22 0 0 0 22-22v-34a22 22 0 0 1 22-22h58" fill="none" stroke="url(#snake-body)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M47 175h87a23 23 0 0 0 23-23v-32a23 23 0 0 1 23-23h54" fill="none" stroke="#effff4" stroke-opacity=".25" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="239" cy="100" r="17" fill="#aaf0bf" stroke="#e7ffed" stroke-opacity=".45" stroke-width="1.5"/>
        <circle cx="245" cy="94" r="2.2" fill="#143a25"/>
        <circle cx="252" cy="94" r="2.2" fill="#143a25"/>
        <path d="M245 104c2 2 5 2 7 0" fill="none" stroke="#2b6a43" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="318" cy="68" r="11" fill="#ff8a4c"/>
        <circle cx="314" cy="64" r="2.5" fill="#ffd4b8" opacity=".85"/>
        <path d="M318 56c1-5 5-8 10-8-1 5-5 8-10 8Z" fill="#8fdd9f"/>
        <g fill="#bdf7cf" opacity=".55">
            <circle cx="288" cy="155" r="2"/><circle cx="314" cy="168" r="1.5"/><circle cx="340" cy="142" r="2.2"/>
        </g>
        <text x="28" y="36" fill="#b9f3c9" opacity=".45" font-family="ui-monospace, monospace" font-size="9" letter-spacing="2">HI 0320</text>
    `);

    const tetris = svg(`
        <defs>
            <linearGradient id="tetris-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#1a2327"/>
                <stop offset="1" stop-color="#0b1114"/>
            </linearGradient>
            ${grid('tetris-grid', '#bfe5dc', .055, 24)}
            <linearGradient id="block-coral" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffb18c"/><stop offset="1" stop-color="#d5532e"/>
            </linearGradient>
            <linearGradient id="block-amber" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffd692"/><stop offset="1" stop-color="#dd9540"/>
            </linearGradient>
            <linearGradient id="block-mint" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#c7f6d4"/><stop offset="1" stop-color="#5aa879"/>
            </linearGradient>
            <linearGradient id="block-cream" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#f7efdd"/><stop offset="1" stop-color="#b9ab8b"/>
            </linearGradient>
            <filter id="tetris-shadow" x="-30%" y="-30%" width="160%" height="180%">
                <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".5"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#tetris-bg)"/>
        <rect width="400" height="240" fill="url(#tetris-grid)"/>
        <rect x="150" y="18" width="100" height="202" rx="10" fill="#070d0f" stroke="#9ec9bd" stroke-opacity=".16"/>
        <g opacity=".13" stroke="#b7ded4" stroke-width="1">
            <path d="M175 18v202M200 18v202M225 18v202M150 68h100M150 118h100M150 168h100"/>
        </g>
        <g filter="url(#tetris-shadow)">
            <g fill="url(#block-cream)">
                <rect x="151" y="193" width="24" height="24" rx="3"/>
                <rect x="176" y="193" width="24" height="24" rx="3"/>
                <rect x="201" y="193" width="24" height="24" rx="3"/>
                <rect x="226" y="193" width="24" height="24" rx="3"/>
            </g>
            <g fill="url(#block-mint)">
                <rect x="176" y="168" width="24" height="24" rx="3"/>
                <rect x="201" y="168" width="24" height="24" rx="3"/>
            </g>
            <g fill="url(#block-coral)">
                <rect x="226" y="168" width="24" height="24" rx="3"/>
                <rect x="201" y="143" width="24" height="24" rx="3"/>
            </g>
            <g fill="url(#block-amber)">
                <rect x="176" y="143" width="24" height="24" rx="3"/>
            </g>
            <g fill="url(#block-coral)">
                <rect x="176" y="31" width="23" height="23" rx="3"/>
                <rect x="200" y="31" width="23" height="23" rx="3"/>
                <rect x="224" y="31" width="23" height="23" rx="3"/>
                <rect x="200" y="56" width="23" height="23" rx="3"/>
            </g>
        </g>
        <g fill="#fff" opacity=".18">
            <rect x="179" y="34" width="17" height="3" rx="1.5"/>
            <rect x="203" y="59" width="17" height="3" rx="1.5"/>
            <rect x="179" y="196" width="18" height="3" rx="1.5"/>
        </g>
        <g font-family="ui-monospace, monospace" fill="#cfe6de">
            <text x="50" y="112" font-size="8" opacity=".38" letter-spacing="2">LEVEL</text>
            <text x="50" y="134" font-size="20" opacity=".8">06</text>
            <text x="310" y="112" font-size="8" opacity=".38" letter-spacing="2">LINES</text>
            <text x="310" y="134" font-size="20" opacity=".8">24</text>
        </g>
        <circle cx="330" cy="55" r="2" fill="#ffd692" opacity=".65"/>
        <circle cx="73" cy="180" r="1.5" fill="#c7f6d4" opacity=".45"/>
    `);

    const pong = svg(`
        <defs>
            <linearGradient id="pong-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#18201a"/><stop offset="1" stop-color="#0a0e0b"/>
            </linearGradient>
            ${grid('pong-grid', '#dfe8d7', .045, 24)}
            <linearGradient id="pong-paddle" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#f2e5c8"/><stop offset="1" stop-color="#c2b596"/>
            </linearGradient>
            <filter id="pong-glow" x="-150%" y="-150%" width="400%" height="400%">
                <feGaussianBlur stdDeviation="7"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#pong-bg)"/>
        <rect width="400" height="240" fill="url(#pong-grid)"/>
        <rect x="26" y="26" width="348" height="188" rx="9" fill="none" stroke="#e9efdf" stroke-opacity=".15"/>
        <path d="M200 34v172" fill="none" stroke="#e9efdf" stroke-opacity=".24" stroke-width="3" stroke-dasharray="10 12"/>
        <text x="122" y="72" text-anchor="middle" fill="#e9efdf" opacity=".45" font-family="ui-monospace, monospace" font-size="30">2</text>
        <text x="278" y="72" text-anchor="middle" fill="#ff9a7d" opacity=".62" font-family="ui-monospace, monospace" font-size="30">5</text>
        <rect x="52" y="87" width="10" height="67" rx="5" fill="url(#pong-paddle)"/>
        <rect x="338" y="65" width="10" height="67" rx="5" fill="#ff8f72"/>
        <circle cx="283" cy="128" r="18" fill="#b8f5cb" opacity=".18" filter="url(#pong-glow)"/>
        <circle cx="276" cy="133" r="10" fill="#b8f5cb" opacity=".22"/>
        <circle cx="271" cy="137" r="6" fill="#b8f5cb" opacity=".32"/>
        <circle cx="265" cy="141" r="8" fill="#b8f5cb"/>
        <circle cx="262" cy="138" r="2.5" fill="#fff" opacity=".7"/>
        <g fill="#e9efdf" opacity=".16">
            <circle cx="80" cy="196" r="1.5"/><circle cx="120" cy="196" r="1.5"/><circle cx="160" cy="196" r="1.5"/><circle cx="240" cy="196" r="1.5"/><circle cx="280" cy="196" r="1.5"/><circle cx="320" cy="196" r="1.5"/>
        </g>
    `);

    const breakout = svg(`
        <defs>
            <linearGradient id="breakout-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#211611"/><stop offset="1" stop-color="#0e0907"/>
            </linearGradient>
            ${grid('breakout-grid', '#ffd8c4', .04, 24)}
            <linearGradient id="breakout-paddle" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#d8cbb0"/><stop offset=".5" stop-color="#faf1de"/><stop offset="1" stop-color="#cfc1a4"/>
            </linearGradient>
            <filter id="breakout-glow" x="-150%" y="-150%" width="400%" height="400%">
                <feGaussianBlur stdDeviation="8"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#breakout-bg)"/>
        <rect width="400" height="240" fill="url(#breakout-grid)"/>
        <g>
            <g fill="#ff8a70">
                <rect x="36" y="30" width="43" height="15" rx="4"/><rect x="86" y="30" width="43" height="15" rx="4"/><rect x="136" y="30" width="43" height="15" rx="4"/><rect x="186" y="30" width="43" height="15" rx="4"/><rect x="236" y="30" width="43" height="15" rx="4"/><rect x="286" y="30" width="43" height="15" rx="4"/><rect x="336" y="30" width="28" height="15" rx="4"/>
            </g>
            <g fill="#f3bb72">
                <rect x="36" y="52" width="43" height="15" rx="4"/><rect x="86" y="52" width="43" height="15" rx="4"/><rect x="136" y="52" width="43" height="15" rx="4"/><rect x="186" y="52" width="43" height="15" rx="4"/><rect x="236" y="52" width="43" height="15" rx="4"/><rect x="286" y="52" width="43" height="15" rx="4"/><rect x="336" y="52" width="28" height="15" rx="4"/>
            </g>
            <g fill="#e9dfc5">
                <rect x="36" y="74" width="43" height="15" rx="4"/><rect x="86" y="74" width="43" height="15" rx="4"/><rect x="136" y="74" width="43" height="15" rx="4"/><rect x="186" y="74" width="43" height="15" rx="4"/><rect x="236" y="74" width="43" height="15" rx="4"/><rect x="286" y="74" width="43" height="15" rx="4"/><rect x="336" y="74" width="28" height="15" rx="4"/>
            </g>
            <g fill="#8ed8ac">
                <rect x="36" y="96" width="43" height="15" rx="4"/><rect x="86" y="96" width="43" height="15" rx="4"/><rect x="136" y="96" width="43" height="15" rx="4"/><rect x="186" y="96" width="43" height="15" rx="4"/><rect x="236" y="96" width="43" height="15" rx="4"/><rect x="286" y="96" width="43" height="15" rx="4"/><rect x="336" y="96" width="28" height="15" rx="4"/>
            </g>
        </g>
        <g fill="#fff" opacity=".12">
            <rect x="39" y="32" width="36" height="2.5" rx="1"/><rect x="139" y="76" width="36" height="2.5" rx="1"/><rect x="239" y="98" width="36" height="2.5" rx="1"/>
        </g>
        <ellipse cx="218" cy="183" rx="58" ry="12" fill="#a8f0c0" opacity=".12" filter="url(#breakout-glow)"/>
        <circle cx="218" cy="163" r="8" fill="#b8f5cb"/>
        <circle cx="214" cy="159" r="2.5" fill="#fff" opacity=".75"/>
        <rect x="166" y="207" width="92" height="11" rx="5.5" fill="url(#breakout-paddle)"/>
        <circle cx="86" cy="183" r="2" fill="#ffd0a2" opacity=".45"/>
        <circle cx="298" cy="140" r="1.5" fill="#ffd0a2" opacity=".35"/>
    `);

    const tile2048 = (() => {
        const values = [
            [2, 4, 8, 16],
            [32, 64, 128, 256],
            [512, 1024, 2048, null],
            [null, 8, 32, null]
        ];
        const colors = {
            2: ['#3a3024', '#d9c8b0'],
            4: ['#433528', '#e6d5bd'],
            8: ['#d7a05b', '#2c1b0d'],
            16: ['#d8894b', '#2c1b0d'],
            32: ['#d16f3d', '#fff3e3'],
            64: ['#c65633', '#fff3e3'],
            128: ['#e2ac5c', '#31200e'],
            256: ['#dc9a4a', '#31200e'],
            512: ['#cd8944', '#2b1b0d'],
            1024: ['#bd6f35', '#fff3e3'],
            2048: ['#e5573c', '#fff7ee']
        };
        const cells = [];
        values.forEach((row, y) => {
            row.forEach((value, x) => {
                const px = 99 + x * 52;
                const py = 19 + y * 52;
                if (value === null) {
                    cells.push(`<rect x="${px}" y="${py}" width="46" height="46" rx="8" fill="#fff" opacity=".035"/>`);
                    return;
                }
                const [bg, ink] = colors[value];
                const glow = value === 2048 ? ' stroke="#ffc09d" stroke-opacity=".5" stroke-width="1.5"' : '';
                const size = value >= 1000 ? 12 : value >= 100 ? 14 : 17;
                cells.push(`<rect x="${px}" y="${py}" width="46" height="46" rx="8" fill="${bg}"${glow}/><text x="${px + 23}" y="${py + 29}" text-anchor="middle" font-family="Bricolage Grotesque, system-ui, sans-serif" font-size="${size}" font-weight="700" fill="${ink}">${value}</text>`);
            });
        });
        return svg(`
            <defs>
                <linearGradient id="tile-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#1e1811"/><stop offset="1" stop-color="#100c08"/>
                </linearGradient>
                <filter id="tile-glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="12"/>
                </filter>
            </defs>
            <rect width="400" height="240" fill="url(#tile-bg)"/>
            <circle cx="320" cy="55" r="80" fill="#e8a24d" opacity=".08" filter="url(#tile-glow)"/>
            <rect x="86" y="6" width="228" height="228" rx="18" fill="#241b12" stroke="#f4c88d" stroke-opacity=".12"/>
            ${cells.join('')}
            <text x="200" y="231" text-anchor="middle" fill="#e8c49c" opacity=".42" font-family="ui-monospace, monospace" font-size="8" letter-spacing="3">JOIN THE NUMBERS</text>
        `);
    })();

    const minesweeper = (() => {
        const rows = 5;
        const cols = 7;
        const cell = 34;
        const gap = 4;
        const startX = 69;
        const startY = 38;
        const board = [
            ['cover', 'cover', 'open:1', 'cover', 'flag', 'cover', 'cover'],
            ['cover', 'open:1', 'open:2', 'open:2', 'cover', 'cover', 'cover'],
            ['cover', 'flag', 'open:2', 'mine', 'open:2', 'cover', 'cover'],
            ['cover', 'cover', 'open:2', 'open:2', 'open:1', 'open:1', 'cover'],
            ['cover', 'cover', 'cover', 'cover', 'cover', 'cover', 'cover']
        ];
        const colors = { 1: '#c45c3a', 2: '#2e7a54', 3: '#38669b' };
        const cells = [];
        for (let y = 0; y < rows; y += 1) {
            for (let x = 0; x < cols; x += 1) {
                const px = startX + x * (cell + gap);
                const py = startY + y * (cell + gap);
                const value = board[y][x];
                if (value.startsWith('open')) {
                    const number = value.split(':')[1];
                    cells.push(`<rect x="${px}" y="${py}" width="${cell}" height="${cell}" rx="6" fill="#dcd8c4"/>`);
                    cells.push(`<text x="${px + cell / 2}" y="${py + 22}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="16" font-weight="700" fill="${colors[number]}">${number}</text>`);
                } else if (value === 'mine') {
                    cells.push(`<rect x="${px}" y="${py}" width="${cell}" height="${cell}" rx="6" fill="#e7a17f"/>`);
                    cells.push(`<circle cx="${px + 17}" cy="${py + 17}" r="7" fill="#3a241a"/>`);
                    cells.push(`<path d="M${px + 17} ${py + 6}v22M${px + 6} ${py + 17}h22M${px + 9} ${py + 9}l16 16M${px + 25} ${py + 9}l-16 16" stroke="#3a241a" stroke-width="2" stroke-linecap="round"/>`);
                } else {
                    cells.push(`<rect x="${px}" y="${py}" width="${cell}" height="${cell}" rx="6" fill="#20372d" stroke="#81b49d" stroke-opacity=".18"/>`);
                    cells.push(`<path d="M${px + 4} ${py + 4}h${cell - 8}" stroke="#fff" stroke-opacity=".12" stroke-width="2" stroke-linecap="round"/>`);
                    if (value === 'flag') {
                        cells.push(`<path d="M${px + 14} ${py + 24}v-13M${px + 14} ${py + 11}l9 3-9 4" fill="none" stroke="#ff9b7d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`);
                    }
                }
            }
        }
        return svg(`
            <defs>
                <linearGradient id="mine-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#13221c"/><stop offset="1" stop-color="#08110d"/>
                </linearGradient>
            </defs>
            <rect width="400" height="240" fill="url(#mine-bg)"/>
            <rect x="63" y="32" width="274" height="194" rx="13" fill="#122019" stroke="#9cc7b4" stroke-opacity=".16"/>
            <text x="76" y="22" fill="#a8cebc" opacity=".62" font-family="ui-monospace, monospace" font-size="10">010</text>
            <circle cx="200" cy="18" r="10" fill="#f0cf72"/>
            <circle cx="196" cy="15" r="1.4" fill="#5d4513"/><circle cx="204" cy="15" r="1.4" fill="#5d4513"/>
            <path d="M195 21c3 3 7 3 10 0" fill="none" stroke="#5d4513" stroke-width="1.6" stroke-linecap="round"/>
            <text x="324" y="22" text-anchor="end" fill="#a8cebc" opacity=".62" font-family="ui-monospace, monospace" font-size="10">00:42</text>
            ${cells.join('')}
        `);
    })();

    const memory = svg(`
        <defs>
            <linearGradient id="memory-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#292116"/><stop offset="1" stop-color="#120e09"/>
            </linearGradient>
            <linearGradient id="memory-back" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#2e574a"/><stop offset="1" stop-color="#183329"/>
            </linearGradient>
            <linearGradient id="memory-front" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#f6edd9"/><stop offset="1" stop-color="#d9cbb0"/>
            </linearGradient>
            <filter id="memory-shadow" x="-30%" y="-30%" width="160%" height="170%">
                <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".5"/>
            </filter>
            <pattern id="memory-pattern" width="12" height="12" patternUnits="userSpaceOnUse">
                <path d="M6 1 11 6 6 11 1 6Z" fill="none" stroke="#bfe8d4" stroke-opacity=".16"/>
            </pattern>
            <filter id="memory-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="8"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#memory-bg)"/>
        <circle cx="320" cy="50" r="90" fill="#f0b25e" opacity=".07" filter="url(#memory-glow)"/>
        <g transform="translate(120 38) rotate(-8)" filter="url(#memory-shadow)">
            <rect width="70" height="94" rx="10" fill="url(#memory-front)" stroke="#fff" stroke-opacity=".35"/>
            <path d="M40 24a17 17 0 1 0 12 28 15 15 0 0 1-12-28Z" fill="#c28a3d"/>
            <circle cx="55" cy="34" r="2" fill="#77511e"/>
        </g>
        <g transform="translate(205 30) rotate(6)" filter="url(#memory-shadow)">
            <rect width="70" height="94" rx="10" fill="url(#memory-back)" stroke="#a8d8c4" stroke-opacity=".25"/>
            <rect x="3" y="3" width="64" height="88" rx="8" fill="url(#memory-pattern)"/>
            <circle cx="35" cy="47" r="13" fill="none" stroke="#bfe8d4" stroke-opacity=".35" stroke-width="2"/>
        </g>
        <g transform="translate(146 124) rotate(5)" filter="url(#memory-shadow)">
            <rect width="70" height="94" rx="10" fill="url(#memory-back)" stroke="#a8d8c4" stroke-opacity=".25"/>
            <rect x="3" y="3" width="64" height="88" rx="8" fill="url(#memory-pattern)"/>
            <circle cx="35" cy="47" r="13" fill="none" stroke="#bfe8d4" stroke-opacity=".35" stroke-width="2"/>
        </g>
        <g transform="translate(238 124) rotate(-6)" filter="url(#memory-shadow)">
            <rect width="70" height="94" rx="10" fill="url(#memory-front)" stroke="#fff" stroke-opacity=".35"/>
            <path d="m35 22 6 15 16 1-13 10 4 16-13-9-13 9 4-16-13-10 16-1Z" fill="#d58b3d"/>
        </g>
        <g fill="#ffd79a" opacity=".6">
            <circle cx="86" cy="58" r="2"/><circle cx="330" cy="178" r="1.6"/><circle cx="70" cy="170" r="1.2"/>
        </g>
    `);

    const ticTacToe = svg(`
        <defs>
            <linearGradient id="ttt-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#1b2114"/><stop offset="1" stop-color="#0c1009"/>
            </linearGradient>
            <filter id="ttt-shadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#000" flood-opacity=".5"/>
            </filter>
            <linearGradient id="ttt-x" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#ffad88"/><stop offset="1" stop-color="#e25a35"/>
            </linearGradient>
            <linearGradient id="ttt-o" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#c8f5d6"/><stop offset="1" stop-color="#6cbd8b"/>
            </linearGradient>
        </defs>
        <rect width="400" height="240" fill="url(#ttt-bg)"/>
        <circle cx="310" cy="70" r="100" fill="#a8d8c4" opacity=".055"/>
        <g stroke="#e8e6d5" stroke-opacity=".26" stroke-width="4" stroke-linecap="round" filter="url(#ttt-shadow)">
            <path d="M166 38v164M234 38v164M100 100h200M100 160h200"/>
        </g>
        <g fill="none" stroke-linecap="round" stroke-width="10" filter="url(#ttt-shadow)">
            <path d="m116 55 34 34m0-34-34 34" stroke="url(#ttt-x)"/>
            <path d="m250 55 34 34m0-34-34 34" stroke="url(#ttt-x)"/>
            <circle cx="200" cy="130" r="23" stroke="url(#ttt-o)"/>
            <path d="m116 175 34 34m0-34-34 34" stroke="url(#ttt-x)"/>
            <circle cx="302" cy="184" r="23" stroke="url(#ttt-o)"/>
        </g>
        <g fill="#fff" opacity=".12">
            <path d="m118 57 3 3M121 57l-3 3" stroke="#fff"/>
        </g>
    `);

    const connectFour = (() => {
        const discMap = {
            '1,5': 'red', '2,5': 'red', '3,5': 'red', '4,5': 'red', '5,4': 'red',
            '1,4': 'yellow', '2,4': 'yellow', '3,4': 'yellow',
            '2,3': 'yellow', '3,3': 'red',
            '3,2': 'yellow', '4,3': 'red',
            '4,2': 'yellow', '5,3': 'red'
        };
        const holes = [];
        for (let row = 0; row < 6; row += 1) {
            for (let col = 0; col < 7; col += 1) {
                const cx = 110 + col * 30;
                const cy = 45 + row * 30;
                const disc = discMap[`${col},${row}`];
                holes.push(`<circle cx="${cx}" cy="${cy}" r="11" fill="#071217"/>`);
                if (disc === 'red') {
                    holes.push(`<circle cx="${cx}" cy="${cy}" r="10" fill="#cf5143"/><circle cx="${cx - 3}" cy="${cy - 3}" r="3" fill="#ffab8f" opacity=".5"/>`);
                } else if (disc === 'yellow') {
                    holes.push(`<circle cx="${cx}" cy="${cy}" r="10" fill="#e7b74e"/><circle cx="${cx - 3}" cy="${cy - 3}" r="3" fill="#ffe8a6" opacity=".55"/>`);
                }
            }
        }
        return svg(`
            <defs>
                <linearGradient id="c4-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#10222a"/><stop offset="1" stop-color="#071015"/>
                </linearGradient>
                <linearGradient id="c4-board" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#255367"/><stop offset="1" stop-color="#123140"/>
                </linearGradient>
                <filter id="c4-shadow" x="-25%" y="-25%" width="150%" height="160%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#000" flood-opacity=".55"/>
                </filter>
            </defs>
            <rect width="400" height="240" fill="url(#c4-bg)"/>
            <rect x="78" y="16" width="244" height="208" rx="20" fill="url(#c4-board)" stroke="#8fc5d2" stroke-opacity=".18" filter="url(#c4-shadow)"/>
            ${holes.join('')}
            <rect x="78" y="16" width="244" height="208" rx="20" fill="none" stroke="#b7e0e8" stroke-opacity=".1"/>
            <path d="M100 110c8-37 34-58 72-62" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="12" stroke-linecap="round"/>
        `);
    })();

    const reaction = svg(`
        <defs>
            <linearGradient id="reaction-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#1c1a0d"/><stop offset="1" stop-color="#0c0b06"/>
            </linearGradient>
            <radialGradient id="reaction-glow" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#ffe36e" stop-opacity=".28"/><stop offset="1" stop-color="#ffe36e" stop-opacity="0"/>
            </radialGradient>
            <filter id="reaction-blur" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="11"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#reaction-bg)"/>
        <circle cx="200" cy="120" r="118" fill="url(#reaction-glow)"/>
        <circle cx="200" cy="120" r="78" fill="#121108" stroke="#ffe36e" stroke-opacity=".22" stroke-width="2"/>
        <circle cx="200" cy="120" r="64" fill="none" stroke="#ffe36e" stroke-opacity=".08" stroke-width="10" filter="url(#reaction-blur)"/>
        <path d="M200 42a78 78 0 0 1 67 39" fill="none" stroke="#ffe36e" stroke-width="5" stroke-linecap="round"/>
        <g stroke="#ffe36e" stroke-opacity=".32" stroke-width="2" stroke-linecap="round">
            <path d="M200 50v8M200 182v8M130 120h8M262 120h8M151 71l6 6M249 169l-6-6M151 169l6-6M249 71l-6 6"/>
        </g>
        <text x="200" y="116" text-anchor="middle" font-family="Bricolage Grotesque, system-ui, sans-serif" font-size="35" font-weight="700" fill="#fff2b5">243</text>
        <text x="200" y="134" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9" letter-spacing="4" fill="#ffe36e" opacity=".7">MS</text>
        <text x="200" y="28" text-anchor="middle" font-family="ui-monospace, monospace" font-size="7" letter-spacing="3" fill="#ffe36e" opacity=".4">REACTION TEST</text>
        <path d="M308 43l-15 21h12l-3 18 15-23h-11l2-16Z" fill="#ffe36e" opacity=".65"/>
        <path d="M74 168l-10 14h8l-2 12 10-15h-7l1-11Z" fill="#ffe36e" opacity=".35"/>
    `);

    const simon = svg(`
        <defs>
            <linearGradient id="simon-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#111b20"/><stop offset="1" stop-color="#080e11"/>
            </linearGradient>
            <filter id="simon-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="10"/>
            </filter>
            <filter id="simon-shadow" x="-25%" y="-25%" width="150%" height="160%">
                <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".5"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#simon-bg)"/>
        <circle cx="200" cy="120" r="112" fill="#5aa8c9" opacity=".05"/>
        <g filter="url(#simon-shadow)">
            <rect x="102" y="24" width="92" height="92" rx="20" fill="#62c98a"/>
            <rect x="206" y="24" width="92" height="92" rx="20" fill="#e85e4c"/>
            <rect x="102" y="124" width="92" height="92" rx="20" fill="#f3bd4a"/>
            <rect x="206" y="124" width="92" height="92" rx="20" fill="#5aa8c9"/>
        </g>
        <rect x="108" y="30" width="80" height="80" rx="16" fill="#bdf8d1" opacity=".26" filter="url(#simon-glow)"/>
        <rect x="108" y="30" width="80" height="80" rx="16" fill="#a4f0bc" opacity=".24"/>
        <g fill="#fff" opacity=".13">
            <rect x="112" y="34" width="52" height="3" rx="1.5"/>
            <rect x="216" y="34" width="52" height="3" rx="1.5"/>
            <rect x="112" y="134" width="52" height="3" rx="1.5"/>
            <rect x="216" y="134" width="52" height="3" rx="1.5"/>
        </g>
        <circle cx="200" cy="120" r="26" fill="#0d1417" stroke="#a7c1c9" stroke-opacity=".18" stroke-width="2"/>
        <circle cx="200" cy="120" r="10" fill="#d7e7ea" opacity=".7"/>
        <text x="200" y="224" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8" letter-spacing="3" fill="#c3d9de" opacity=".42">WATCH · REPEAT</text>
    `);

    const whack = svg(`
        <defs>
            <linearGradient id="whack-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#173326"/><stop offset="1" stop-color="#09170f"/>
            </linearGradient>
            <linearGradient id="mole-fur" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#b97a4f"/><stop offset="1" stop-color="#7c452c"/>
            </linearGradient>
            <filter id="whack-shadow" x="-30%" y="-30%" width="160%" height="170%">
                <feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#000" flood-opacity=".45"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#whack-bg)"/>
        <g stroke="#67b780" stroke-opacity=".2" stroke-width="2" stroke-linecap="round">
            <path d="M46 210c4-14 2-23-2-31M56 210c-1-10 3-18 8-24M330 210c-4-14-2-23 3-31M342 210c1-10-3-18-8-24M140 214c2-8 0-14-3-19M268 214c-2-8 0-14 3-19"/>
        </g>
        <g filter="url(#whack-shadow)">
            <ellipse cx="112" cy="167" rx="45" ry="17" fill="#07120c" stroke="#6eab7d" stroke-opacity=".25" stroke-width="5"/>
            <ellipse cx="200" cy="178" rx="47" ry="18" fill="#07120c" stroke="#6eab7d" stroke-opacity=".3" stroke-width="5"/>
            <ellipse cx="288" cy="167" rx="45" ry="17" fill="#07120c" stroke="#6eab7d" stroke-opacity=".25" stroke-width="5"/>
        </g>
        <g filter="url(#whack-shadow)">
            <ellipse cx="200" cy="178" rx="37" ry="14" fill="#3e2517"/>
            <circle cx="200" cy="137" r="34" fill="url(#mole-fur)"/>
            <circle cx="181" cy="111" r="10" fill="#8d5336"/>
            <circle cx="219" cy="111" r="10" fill="#8d5336"/>
            <ellipse cx="200" cy="147" rx="21" ry="15" fill="#d9a27b"/>
            <circle cx="200" cy="141" r="6" fill="#3b2018"/>
            <circle cx="185" cy="130" r="3.2" fill="#1e120c"/>
            <circle cx="215" cy="130" r="3.2" fill="#1e120c"/>
            <circle cx="186" cy="129" r="1" fill="#fff" opacity=".7"/>
            <circle cx="216" cy="129" r="1" fill="#fff" opacity=".7"/>
            <path d="M190 151c4 4 16 4 20 0" fill="none" stroke="#5b3020" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="translate(298 44) rotate(32)" filter="url(#whack-shadow)">
            <rect x="0" y="0" width="13" height="77" rx="6" fill="#a9774c"/>
            <rect x="-17" y="-17" width="48" height="36" rx="10" fill="#d9c6a4"/>
            <rect x="-14" y="-14" width="42" height="7" rx="3.5" fill="#fff" opacity=".28"/>
        </g>
        <g stroke="#f3d795" stroke-opacity=".55" stroke-width="2" stroke-linecap="round">
            <path d="M260 69l7-8M268 78l10-4M256 59l2-10"/>
        </g>
        <circle cx="94" cy="80" r="1.6" fill="#b9e7c5" opacity=".5"/>
        <circle cx="323" cy="133" r="1.2" fill="#b9e7c5" opacity=".4"/>
    `);

    const rockPaperScissors = svg(`
        <defs>
            <linearGradient id="rps-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#241710"/><stop offset="1" stop-color="#100b08"/>
            </linearGradient>
            <linearGradient id="rps-tile" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#f5ecd9"/><stop offset="1" stop-color="#d6c7aa"/>
            </linearGradient>
            <linearGradient id="rps-stone" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#c9c3b4"/><stop offset="1" stop-color="#807b6d"/>
            </linearGradient>
            <filter id="rps-shadow" x="-30%" y="-30%" width="160%" height="180%">
                <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".5"/>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#rps-bg)"/>
        <circle cx="328" cy="55" r="90" fill="#ffab87" opacity=".07"/>
        <g transform="translate(54 84) rotate(-8)" filter="url(#rps-shadow)">
            <rect width="82" height="82" rx="18" fill="url(#rps-tile)" stroke="#fff" stroke-opacity=".3"/>
            <path d="M24 57c-7-7-4-18 5-21 0-10 13-15 20-8 9-5 20 2 18 12 8 6 4 19-5 20-7 5-15 4-20 0-8 5-17 2-18-3Z" fill="url(#rps-stone)"/>
            <path d="M30 40c5-7 17-8 23-2M32 53c7 3 16 3 23-1" fill="none" stroke="#f2eee2" stroke-opacity=".2" stroke-width="2" stroke-linecap="round"/>
        </g>
        <g transform="translate(160 76) rotate(3)" filter="url(#rps-shadow)">
            <rect width="86" height="86" rx="18" fill="url(#rps-tile)" stroke="#fff" stroke-opacity=".3"/>
            <path d="M23 25h43l-5 47H28Z" fill="#fffaf0" stroke="#cdbb99"/>
            <path d="M30 38h29M29 46h29M28 54h22" fill="none" stroke="#cdbb99" stroke-width="2" stroke-linecap="round"/>
            <path d="M43 18h18v10H43Z" fill="#e7d7b9" stroke="#cdbb99"/>
        </g>
        <g transform="translate(270 87) rotate(9)" filter="url(#rps-shadow)">
            <rect width="82" height="82" rx="18" fill="url(#rps-tile)" stroke="#fff" stroke-opacity=".3"/>
            <circle cx="25" cy="59" r="9" fill="none" stroke="#5d9b76" stroke-width="5"/>
            <circle cx="59" cy="59" r="9" fill="none" stroke="#5d9b76" stroke-width="5"/>
            <path d="m31 52 26-27M53 52 27 25" fill="none" stroke="#5d9b76" stroke-width="5" stroke-linecap="round"/>
            <circle cx="44" cy="38" r="3.5" fill="#3d7a56"/>
        </g>
        <g font-family="ui-monospace, monospace" font-size="7" letter-spacing="2" fill="#ffcfb8" opacity=".42">
            <text x="60" y="194">ROCK</text>
            <text x="177" y="194">PAPER</text>
            <text x="286" y="194">SCISSORS</text>
        </g>
    `);

    const neonRush = svg(`
        <defs>
            <linearGradient id="nr-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#02030c"/>
                <stop offset=".58" stop-color="#10082a"/>
                <stop offset=".82" stop-color="#3b115c"/>
                <stop offset="1" stop-color="#0a0618"/>
            </linearGradient>
            <linearGradient id="nr-road" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#080c1c"/>
                <stop offset="1" stop-color="#04050c"/>
            </linearGradient>
            <linearGradient id="nr-ship" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#173648"/>
                <stop offset=".55" stop-color="#0a1624"/>
                <stop offset="1" stop-color="#060b14"/>
            </linearGradient>
            <radialGradient id="nr-horizon" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#ff3fc8" stop-opacity=".55"/>
                <stop offset=".45" stop-color="#8f2dff" stop-opacity=".24"/>
                <stop offset="1" stop-color="#8f2dff" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="nr-orb" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#ffffff"/>
                <stop offset=".28" stop-color="#7bfaff"/>
                <stop offset="1" stop-color="#21d8ff" stop-opacity="0"/>
            </radialGradient>
            <filter id="nr-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <pattern id="nr-grid" width="34" height="20" patternUnits="userSpaceOnUse">
                <path d="M0 20h34M17 0v20" fill="none" stroke="#39e6ff" stroke-opacity=".12" stroke-width="1"/>
            </pattern>
        </defs>

        <rect width="400" height="240" fill="url(#nr-sky)"/>
        <circle cx="204" cy="120" r="150" fill="url(#nr-horizon)"/>

        <g fill="#cfe9ff" opacity=".55">
            <circle cx="56" cy="44" r="1.1"/><circle cx="112" cy="28" r=".8"/>
            <circle cx="168" cy="54" r=".9"/><circle cx="298" cy="35" r="1"/>
            <circle cx="344" cy="66" r=".8"/><circle cx="264" cy="18" r=".7"/>
            <circle cx="30" cy="88" r=".7"/><circle cx="378" cy="112" r=".9"/>
        </g>

        <g opacity=".9">
            <path d="M0 132h62v-30h22v18h18V92h30v40h22V78h16v54h14V64h30v68h20v-26h20v26h22V84h22v48h34v-22h18v22h18V96h30v-20h20v56h30V36h28v96" fill="#080617"/>
            <path d="M0 138h400v34H0Z" fill="#05040f"/>
            <g fill="#35e7ff" opacity=".36">
                <rect x="20" y="112" width="2" height="3"/><rect x="28" y="112" width="2" height="3"/>
                <rect x="52" y="118" width="2" height="3"/><rect x="98" y="124" width="2" height="3"/>
                <rect x="132" y="106" width="2" height="3"/><rect x="194" y="118" width="2" height="3"/>
                <rect x="222" y="96" width="2" height="3"/><rect x="252" y="114" width="2" height="3"/>
                <rect x="304" y="124" width="2" height="3"/><rect x="338" y="108" width="2" height="3"/>
                <rect x="362" y="120" width="2" height="3"/><rect x="376" y="96" width="2" height="3"/>
            </g>
            <g fill="#ff57cf" opacity=".3">
                <rect x="44" y="120" width="2" height="3"/><rect x="78" y="100" width="2" height="3"/>
                <rect x="154" y="112" width="2" height="3"/><rect x="212" y="108" width="2" height="3"/>
                <rect x="286" y="118" width="2" height="3"/><rect x="326" y="94" width="2" height="3"/>
                <rect x="354" y="130" width="2" height="3"/><rect x="384" y="112" width="2" height="3"/>
            </g>
        </g>

        <path d="M168 240 196 124h8l28 116Z" fill="url(#nr-road)"/>
        <path d="M168 240 196 124h8l28 116Z" fill="url(#nr-grid)" opacity=".8"/>
        <path d="M168 240 196 124M232 240l-4-116" stroke="#34e5ff" stroke-width="2" filter="url(#nr-glow)" opacity=".8"/>
        <g stroke="#a869ff" stroke-opacity=".75" stroke-width="1.4" fill="none">
            <path d="M183 240 199 124M217 240l-3-116"/>
            <path d="M188 224h24M192 204h16M194 188h12M196 172h8M197 156h6M198 140h4"/>
        </g>

        <g filter="url(#nr-glow)">
            <circle cx="200" cy="190" r="10" fill="url(#nr-orb)"/>
            <circle cx="200" cy="166" r="8" fill="url(#nr-orb)"/>
            <circle cx="200" cy="147" r="6" fill="url(#nr-orb)"/>
        </g>

        <g opacity=".92">
            <g transform="translate(134 134)">
                <rect x="-2" y="0" width="4" height="54" rx="2" fill="#ff45cc" filter="url(#nr-glow)"/>
                <rect x="-8" y="52" width="16" height="5" rx="2" fill="#170a1b" stroke="#ff7bdc" stroke-opacity=".6"/>
                <path d="M-8 10h16M-8 22h16M-8 34h16" stroke="#ff8de3" stroke-opacity=".5" stroke-width="1"/>
            </g>
            <g transform="translate(266 134)">
                <rect x="-2" y="0" width="4" height="54" rx="2" fill="#ff45cc" filter="url(#nr-glow)"/>
                <rect x="-8" y="52" width="16" height="5" rx="2" fill="#170a1b" stroke="#ff7bdc" stroke-opacity=".6"/>
                <path d="M-8 10h16M-8 22h16M-8 34h16" stroke="#ff8de3" stroke-opacity=".5" stroke-width="1"/>
            </g>
        </g>

        <g stroke="#87f7ff" stroke-opacity=".24" stroke-width="1.4" stroke-linecap="round">
            <path d="M118 212 88 226M282 212l30 14M104 170 74 178M296 170l30 8M92 132 70 136M308 132l22 4"/>
        </g>

        <g transform="translate(200 207)" filter="url(#nr-glow)">
            <ellipse cx="0" cy="22" rx="46" ry="9" fill="#23e6ff" opacity=".13"/>
            <path d="M0-26 12-3l46 17-2 7-44-4-4 9-8 2-8-2-4-9-44 4-2-7 46-17Z" fill="url(#nr-ship)" stroke="#66f7ff" stroke-opacity=".55" stroke-width=".8"/>
            <path d="M0-20 6-4v12l-6 4-6-4V-4Z" fill="#52f5ff" opacity=".85"/>
            <path d="M-34 8 0 2l34 6-2 4-32-2-6 3-6-3-32 2Z" fill="#ff3cc8" opacity=".72"/>
            <path d="M-8 7h-16M8 7h16" stroke="#9cfbff" stroke-width="1.4" stroke-linecap="round"/>
            <rect x="-15" y="12" width="8" height="4" rx="2" fill="#71fbff"/>
            <rect x="7" y="12" width="8" height="4" rx="2" fill="#71fbff"/>
            <path d="M-11 16v8M11 16v8" stroke="#35e7ff" stroke-width="2" stroke-linecap="round" opacity=".6"/>
        </g>

        <g font-family="ui-monospace, monospace" font-size="6" letter-spacing="1.8" fill="#9defff" opacity=".5">
            <text x="18" y="24">SECTOR 03</text>
            <text x="326" y="24">188 KM/H</text>
            <text x="18" y="228">NEON RUSH</text>
            <text x="330" y="228">NIGHT CIRCUIT</text>
        </g>
    `);

    window.ARCADE_ART = {
        snake,
        tetris,
        pong,
        breakout,
        '2048': tile2048,
        minesweeper,
        memory,
        'tic-tac-toe': ticTacToe,
        'connect-four': connectFour,
        'reaction-time': reaction,
        'simon-says': simon,
        'whack-a-mole': whack,
        'rock-paper-scissors': rockPaperScissors,
        'neon-rush': neonRush
    };
})();
