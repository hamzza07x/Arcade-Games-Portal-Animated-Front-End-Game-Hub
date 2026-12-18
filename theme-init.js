/* ==========================================================================
   Arcade Games Portal — theme boot
   Runs synchronously before the stylesheet so the first paint already has
   the saved theme (or the operating system preference). External file so a
   strict Content-Security-Policy can block inline scripts.
   ========================================================================== */

(function () {
    'use strict';

    var root = document.documentElement;
    var theme = 'dark';

    try {
        var saved = localStorage.getItem('arcade-theme');
        if (saved === 'light' || saved === 'dark') {
            theme = saved;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
            theme = 'light';
        }
    } catch (error) {
        /* Storage can be blocked; dark is the safe default. */
    }

    root.setAttribute('data-theme', theme);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', theme === 'light' ? '#f3eee4' : '#070b12');
    }
})();
