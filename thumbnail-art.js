/* ==========================================================================
   Arcade Games Portal — bespoke game artwork
   Five hand-built inline SVG scenes. No image requests and no repeated
   stock art. Each illustration uses the game's own palette and motifs.
   ========================================================================== */

(() => {
    'use strict';

    const svg = (inner) => `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;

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

    const skybound = svg(`
        <defs>
            <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#0b3866"/>
                <stop offset=".45" stop-color="#2d7fb8"/>
                <stop offset=".76" stop-color="#8fd3e8"/>
                <stop offset="1" stop-color="#ffe1b0"/>
            </linearGradient>
            <radialGradient id="sb-sun" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#fff6d8"/>
                <stop offset=".4" stop-color="#ffd166" stop-opacity=".8"/>
                <stop offset="1" stop-color="#ffd166" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="sb-grass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#8fe3c0"/>
                <stop offset="1" stop-color="#3c9c7b"/>
            </linearGradient>
            <linearGradient id="sb-rock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#33465c"/>
                <stop offset="1" stop-color="#141d2c"/>
            </linearGradient>
            <radialGradient id="sb-crystal" cx=".4" cy=".3" r=".8">
                <stop offset="0" stop-color="#ffffff"/>
                <stop offset=".4" stop-color="#b5f3ff"/>
                <stop offset="1" stop-color="#4cb8ff"/>
            </radialGradient>
            <filter id="sb-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="2.4" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#sb-sky)"/>
        <circle cx="316" cy="58" r="70" fill="url(#sb-sun)"/>
        <g fill="#ffffff" opacity=".34">
            <ellipse cx="84" cy="58" rx="42" ry="12"/><ellipse cx="112" cy="50" rx="28" ry="9"/>
            <ellipse cx="286" cy="106" rx="52" ry="13"/><ellipse cx="322" cy="98" rx="30" ry="9"/>
            <ellipse cx="42" cy="126" rx="34" ry="9"/>
        </g>
        <g fill="#0e2438" opacity=".4">
            <path d="m0 176 42-34 36 22 38-38 40 32 42-46 46 38 52-30 54 40 50-22v52H0Z"/>
        </g>
        <g>
            <path d="M56 138c26-10 70-10 94 0l-14 13H68Z" fill="url(#sb-grass)"/>
            <path d="M68 151h70l-12 46-20 22-24-24Z" fill="url(#sb-rock)"/>
            <path d="M68 151h70l-4 8H72Z" fill="#0a1220" opacity=".35"/>
        </g>
        <g>
            <path d="M236 170c30-11 84-11 112 0l-18 14h-76Z" fill="url(#sb-grass)"/>
            <path d="M254 184h76l-16 46-22 20-26-20Z" fill="url(#sb-rock)"/>
            <path d="M254 184h76l-5 8h-66Z" fill="#0a1220" opacity=".35"/>
        </g>
        <g>
            <path d="M146 96c16-7 44-7 58 0l-8 8h-42Z" fill="url(#sb-grass)"/>
            <path d="M154 104h42l-8 30-13 14-14-14Z" fill="url(#sb-rock)"/>
        </g>
        <g filter="url(#sb-glow)">
            <path d="m175 118 7 14-7 18-7-18Z" fill="url(#sb-crystal)"/>
            <path d="m276 130 6 12-6 15-6-15Z" fill="url(#sb-crystal)"/>
            <path d="m206 46 5 10-5 12-5-12Z" fill="url(#sb-crystal)" opacity=".9"/>
        </g>
        <g transform="translate(196 132)">
            <ellipse cx="0" cy="26" rx="16" ry="4" fill="#0a1524" opacity=".35"/>
            <path d="M-9 10h18l-3 16H-6Z" fill="#ffd166"/>
            <circle cx="0" cy="-2" r="9" fill="#e8f8ff" stroke="#39637e" stroke-width="1.2"/>
            <circle cx="3" cy="-2" r="2.4" fill="#1d3448"/>
            <path d="M-8 10-16 2M8 10 16 2" stroke="#e8f8ff" stroke-width="2.4" stroke-linecap="round"/>
        </g>
        <g transform="translate(318 86)" filter="url(#sb-glow)">
            <ellipse cx="0" cy="0" rx="22" ry="30" fill="none" stroke="#ffe9a8" stroke-width="2" opacity=".7"/>
            <ellipse cx="0" cy="0" rx="15" ry="22" fill="#ffd166" opacity=".14"/>
            <circle cx="0" cy="0" r="4" fill="#fff8dd"/>
        </g>
        <g font-family="ui-monospace, monospace" font-size="6" letter-spacing="1.8" fill="#eafcff" opacity=".62">
            <text x="18" y="24">LEVEL 02</text>
            <text x="330" y="24">3 CRYSTALS</text>
            <text x="18" y="228">SKYBOUND</text>
            <text x="324" y="228">FLOATING ISLES</text>
        </g>
    `);

    const cyberMaze = svg(`
        <defs>
            <linearGradient id="cm-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#02100c"/>
                <stop offset=".6" stop-color="#06231c"/>
                <stop offset="1" stop-color="#03130f"/>
            </linearGradient>
            <linearGradient id="cm-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#0b4436"/>
                <stop offset="1" stop-color="#03110d"/>
            </linearGradient>
            <linearGradient id="cm-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#22d99d"/>
                <stop offset="1" stop-color="#0a3d2e"/>
            </linearGradient>
            <radialGradient id="cm-key" cx=".4" cy=".3" r=".8">
                <stop offset="0" stop-color="#fff8d8"/>
                <stop offset=".45" stop-color="#ffd166"/>
                <stop offset="1" stop-color="#ff9f1c"/>
            </radialGradient>
            <filter id="cm-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="2.6" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <pattern id="cm-grid" width="18" height="12" patternUnits="userSpaceOnUse">
                <path d="M0 12h18M9 0v12" fill="none" stroke="#4dffd0" stroke-opacity=".1" stroke-width=".8"/>
            </pattern>
        </defs>
        <rect width="400" height="240" fill="url(#cm-bg)"/>
        <path d="M34 240 176 96h48L366 240Z" fill="url(#cm-floor)"/>
        <path d="M34 240 176 96h48L366 240Z" fill="url(#cm-grid)"/>
        <g fill="url(#cm-wall)" opacity=".95">
            <path d="M34 240 176 96h13l-136 144Z"/>
            <path d="M102 240 192 96h11L119 240Z" opacity=".8"/>
            <path d="M248 96h12l62 144h-12Z" opacity=".8"/>
            <path d="M279 96h13l54 144h-13Z"/>
        </g>
        <g fill="none" stroke="#5cffd8" stroke-width="1.4" opacity=".8" filter="url(#cm-glow)">
            <path d="M34 240 176 96M366 240 224 96M102 240 192 96M119 240 203 96M248 96l62 144M279 96l54 144"/>
            <path d="M154 220h92M186 196h48M166 172h22M220 172h26M194 148h28"/>
        </g>
        <g opacity=".55" fill="#0a2b21" stroke="#1fd6a0" stroke-opacity=".35">
            <path d="M292 60h78v52h-78Z"/>
            <path d="M306 72h50v28h-50Z" fill="none"/>
            <path d="M318 86h26M331 72v28" stroke="#54ffd6" stroke-width="1.4"/>
        </g>
        <g transform="translate(200 156)" filter="url(#cm-glow)">
            <path d="M0-20 12-4v28L0 40-12 24V-4Z" fill="url(#cm-key)" stroke="#fff3c4" stroke-width=".8"/>
            <path d="M-6-8h12M0-8v22M-5 6h10" stroke="#8a5a00" stroke-width="1.5" opacity=".65"/>
        </g>
        <g transform="translate(306 130)">
            <ellipse cx="0" cy="0" rx="21" ry="27" fill="none" stroke="#7dffdf" stroke-width="2" filter="url(#cm-glow)"/>
            <ellipse cx="0" cy="0" rx="13" ry="18" fill="#2dffc0" opacity=".14"/>
            <path d="M-4 12V0a6 6 0 1 1 8 0v12" fill="none" stroke="#dcfff4" stroke-width="2"/>
        </g>
        <g transform="translate(148 182) scale(.72)">
            <circle cx="0" cy="0" r="14" fill="#3cf5c0" opacity=".2" filter="url(#cm-glow)"/>
            <path d="m0-10 8 6v9L0 12l-8-7v-9Z" fill="#06251b" stroke="#5cffd8" stroke-width="1.3"/>
            <circle cx="0" cy="0" r="3" fill="#5cffd8"/>
        </g>
        <g font-family="ui-monospace, monospace" font-size="6" letter-spacing="1.8" fill="#a9ffe7" opacity=".55">
            <text x="18" y="24">GRID 03</text>
            <text x="326" y="24">02:14 LEFT</text>
            <text x="18" y="228">CYBER MAZE</text>
            <text x="318" y="228">KEYS 2 / 4</text>
        </g>
    `);

    const asteroidEscape = svg(`
        <defs>
            <linearGradient id="ae-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#02040d"/>
                <stop offset=".55" stop-color="#08122b"/>
                <stop offset="1" stop-color="#030711"/>
            </linearGradient>
            <radialGradient id="ae-nebula" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#ff7a45" stop-opacity=".28"/>
                <stop offset=".55" stop-color="#6b3cff" stop-opacity=".12"/>
                <stop offset="1" stop-color="#6b3cff" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="ae-nebula2" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#39c9ff" stop-opacity=".2"/>
                <stop offset="1" stop-color="#39c9ff" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="ae-ship" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#eef4ff"/>
                <stop offset=".5" stop-color="#8fa8c4"/>
                <stop offset="1" stop-color="#33465c"/>
            </linearGradient>
            <linearGradient id="ae-rock" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="#7a6a5c"/>
                <stop offset=".55" stop-color="#413832"/>
                <stop offset="1" stop-color="#1b1715"/>
            </linearGradient>
            <filter id="ae-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#ae-bg)"/>
        <circle cx="118" cy="96" r="130" fill="url(#ae-nebula)"/>
        <circle cx="314" cy="152" r="110" fill="url(#ae-nebula2)"/>
        <g fill="#dce9ff" opacity=".65">
            <circle cx="40" cy="34" r="1.2"/><circle cx="84" cy="66" r=".8"/><circle cx="132" cy="26" r="1"/>
            <circle cx="176" cy="58" r=".7"/><circle cx="222" cy="24" r="1.1"/><circle cx="264" cy="52" r=".8"/>
            <circle cx="304" cy="30" r=".9"/><circle cx="352" cy="64" r="1"/><circle cx="382" cy="22" r=".7"/>
            <circle cx="58" cy="112" r=".7"/><circle cx="106" cy="144" r=".8"/><circle cx="26" cy="176" r=".9"/>
            <circle cx="194" cy="104" r=".7"/><circle cx="238" cy="126" r=".9"/><circle cx="344" cy="106" r=".8"/>
            <circle cx="374" cy="154" r=".7"/><circle cx="142" cy="196" r=".8"/><circle cx="284" cy="210" r=".7"/>
        </g>
        <g transform="translate(322 62)">
            <circle r="34" fill="#2a4b7a"/>
            <path d="M-34 0a34 34 0 0 0 68 0Z" fill="#162d4a" opacity=".6"/>
            <ellipse rx="54" ry="10" fill="none" stroke="#8fb8ff" stroke-opacity=".5" stroke-width="2" transform="rotate(-18)"/>
            <circle cx="-10" cy="-9" r="7" fill="#4a7fb8" opacity=".5"/>
        </g>
        <g opacity=".95">
            <g transform="translate(96 150)">
                <path d="M-30-16 26-28l22 20-24 27-36-6Z" fill="url(#ae-rock)" stroke="#0c0908" stroke-width="1.4"/>
                <path d="M-12-12 8-18l4 10-16 6Z" fill="#000" opacity=".25"/>
            </g>
            <g transform="translate(276 174) scale(.72)">
                <path d="M-24-18 22-26l20 18-18 26-32-4Z" fill="url(#ae-rock)" stroke="#0c0908" stroke-width="1.4"/>
                <path d="M-8-14 10-18l2 10-14 4Z" fill="#000" opacity=".3"/>
            </g>
            <g transform="translate(196 58) scale(.56)">
                <path d="M-24-18 22-26l20 18-18 26-32-4Z" fill="url(#ae-rock)" stroke="#0c0908" stroke-width="1.4"/>
            </g>
        </g>
        <g transform="translate(200 178)" filter="url(#ae-glow)">
            <ellipse cx="0" cy="30" rx="42" ry="9" fill="#ff8a5c" opacity=".14"/>
            <path d="M0-30 10-8l40 22-6 7-34-6-5 12h-10l-5-12-34 6-6-7 40-22Z" fill="url(#ae-ship)" stroke="#dff2ff" stroke-opacity=".5" stroke-width=".8"/>
            <path d="M0-22 5-2v14l-5 6-5-6V-2Z" fill="#57d9ff"/>
            <path d="M-26 6 0 0l26 6-2 4-24-2-26 4Z" fill="#ff8a5c" opacity=".75"/>
            <path d="M-100 6h-16M-8 24v14M8 24v14" stroke="#ffb27a" stroke-width="2" stroke-linecap="round" opacity=".7"/>
            <path d="M-8 30-3 42 0 34l3 8 5-12" fill="#ffd166" opacity=".9"/>
        </g>
        <g filter="url(#ae-glow)">
            <circle cx="126" cy="82" r="9" fill="#ffb35c" opacity=".2"/>
            <circle cx="126" cy="82" r="4" fill="#ffe6b8"/>
            <circle cx="252" cy="122" r="11" fill="#7fe7ff" opacity=".18"/>
            <circle cx="252" cy="122" r="4" fill="#e6fbff"/>
        </g>
        <g font-family="ui-monospace, monospace" font-size="6" letter-spacing="1.8" fill="#ffd9c4" opacity=".55">
            <text x="18" y="24">SECTOR 02</text>
            <text x="326" y="24">HULL 3 / 3</text>
            <text x="18" y="228">ASTEROID ESCAPE</text>
            <text x="304" y="228">DEEP FIELD</text>
        </g>
    `);

    const gravityShift = svg(`
        <defs>
            <linearGradient id="gs-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#05060f"/>
                <stop offset=".55" stop-color="#0b1526"/>
                <stop offset="1" stop-color="#03050c"/>
            </linearGradient>
            <radialGradient id="gs-light" cx=".5" cy=".5" r=".5">
                <stop offset="0" stop-color="#ffd15c" stop-opacity=".3"/>
                <stop offset="1" stop-color="#ffd15c" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="gs-ball" cx=".38" cy=".32" r=".75">
                <stop offset="0" stop-color="#ffffff"/>
                <stop offset=".35" stop-color="#fff0a8"/>
                <stop offset=".72" stop-color="#ffc83d"/>
                <stop offset="1" stop-color="#c47a00"/>
            </radialGradient>
            <linearGradient id="gs-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#2a3346"/>
                <stop offset="1" stop-color="#101521"/>
            </linearGradient>
            <linearGradient id="gs-neon" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stop-color="#6ef0d0"/>
                <stop offset="1" stop-color="#ffd15c"/>
            </linearGradient>
            <filter id="gs-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>
        <rect width="400" height="240" fill="url(#gs-bg)"/>
        <circle cx="200" cy="124" r="150" fill="url(#gs-light)"/>
        <g fill="none" stroke="#3a4a66" stroke-width="1.2" opacity=".8">
            <ellipse cx="200" cy="120" rx="122" ry="82"/>
            <ellipse cx="200" cy="120" rx="98" ry="65" opacity=".6"/>
            <ellipse cx="200" cy="120" rx="74" ry="49" opacity=".4"/>
            <ellipse cx="200" cy="120" rx="50" ry="33" opacity=".25"/>
        </g>
        <path d="M78 196h244l18 44H60Z" fill="url(#gs-wall)" stroke="#2f3c50"/>
        <path d="M78 196h244" stroke="url(#gs-neon)" stroke-width="2" filter="url(#gs-glow)"/>
        <g fill="#182234" stroke="#3a506e" stroke-width="1">
            <rect x="96" y="152" width="30" height="9" rx="2"/>
            <rect x="146" y="170" width="42" height="9" rx="2"/>
            <rect x="220" y="160" width="34" height="9" rx="2"/>
            <rect x="286" y="178" width="48" height="9" rx="2"/>
        </g>
        <g fill="none" stroke="#6ef0d0" stroke-width="1.2" opacity=".75">
            <path d="M94 180h34M144 196h46M218 186h38M284 204h52"/>
            <path d="M108 181v10M160 197v10M234 187v10M308 205v10"/>
        </g>
        <g transform="translate(200 120)">
            <path d="M-104-70a140 140 0 0 1 208 0" fill="none" stroke="#6ef0d0" stroke-opacity=".25" stroke-width="2"/>
            <path d="M-82-92a118 118 0 0 1 164 0" fill="none" stroke="#ffd15c" stroke-opacity=".2" stroke-width="2"/>
        </g>
        <g transform="translate(200 196)" filter="url(#gs-glow)">
            <ellipse cx="0" cy="10" rx="26" ry="6" fill="#ffc83d" opacity=".25"/>
            <circle cx="0" cy="-24" r="19" fill="url(#gs-ball)"/>
            <path d="M-13-33a18 18 0 0 1 9-7" fill="none" stroke="#fffbe6" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
            <path d="m-6-24 5 5 10-11" fill="none" stroke="#c47a00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
        </g>
        <g opacity=".9">
            <g transform="translate(310 96)">
                <rect x="-2" y="-24" width="4" height="48" rx="2" fill="#ffd15c" filter="url(#gs-glow)"/>
                <rect x="-18" y="-3" width="36" height="5" rx="2" fill="#ffd15c" opacity=".7"/>
                <circle cx="0" cy="0" r="4" fill="#fff8d8"/>
            </g>
            <g transform="translate(92 80) scale(.7)">
                <rect x="-2" y="-20" width="4" height="40" rx="2" fill="#6ef0d0" filter="url(#gs-glow)"/>
                <rect x="-15" y="-2" width="30" height="4" rx="2" fill="#6ef0d0" opacity=".7"/>
            </g>
        </g>
        <g transform="translate(200 52)">
            <path d="M-11-6 0 7 11-6" fill="none" stroke="#6ef0d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
            <path d="M-11 8 0 21 11 8" fill="none" stroke="#6ef0d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>
        </g>
        <g font-family="ui-monospace, monospace" font-size="6" letter-spacing="1.8" fill="#fff1c4" opacity=".55">
            <text x="18" y="24">LEVEL 03</text>
            <text x="330" y="24">GRAVITY: EAST</text>
            <text x="18" y="228">GRAVITY SHIFT</text>
            <text x="310" y="228">CORE RUN</text>
        </g>
    `);

    window.ARCADE_ART = {
        'neon-rush': neonRush,
        skybound,
        'cyber-maze': cyberMaze,
        'asteroid-escape': asteroidEscape,
        'gravity-shift': gravityShift
    };
})();
