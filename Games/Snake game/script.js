(() => {
    'use strict';

    const body = document.body;
    const loadingScreen = document.getElementById('loadingScreen');
    const landingPage = document.getElementById('landingPage');
    const transitionOverlay = document.getElementById('transitionOverlay');
    const playBtn = document.getElementById('playBtn');
    const bgAnimation = document.getElementById('bgAnimation');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const bootStart = performance.now();
    let revealed = false;
    let launching = false;
    let fallbackTimer = 0;

    body.classList.add('is-loading');

    const generateParticles = () => {
        if (!bgAnimation || reduceMotion.matches) return;
        const count = window.innerWidth < 720 ? 9 : 16;

        for (let i = 0; i < count; i += 1) {
            const particle = document.createElement('span');
            const size = Math.random() * 16 + 8;
            particle.className = 'snake-particle';
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.animationDelay = `${Math.random() * 18}s`;
            particle.style.animationDuration = `${Math.random() * 10 + 18}s`;
            bgAnimation.appendChild(particle);
        }
    };

    const reveal = () => {
        if (revealed) return;
        revealed = true;
        window.clearTimeout(fallbackTimer);
        loadingScreen.classList.add('fade-out');
        landingPage.classList.add('show');
        body.classList.remove('is-loading');
        window.setTimeout(() => loadingScreen.remove(), 650);
    };

    const revealAfterMinimum = () => {
        const elapsed = performance.now() - bootStart;
        window.setTimeout(reveal, Math.max(0, 1000 - elapsed));
    };

    if (document.readyState === 'complete') {
        revealAfterMinimum();
    } else {
        window.addEventListener('load', revealAfterMinimum, { once: true });
    }

    fallbackTimer = window.setTimeout(reveal, 3000);

    const launch = () => {
        if (launching) return;
        launching = true;
        transitionOverlay.classList.add('active');
        transitionOverlay.setAttribute('aria-hidden', 'false');
        playBtn.disabled = true;
        playBtn.setAttribute('aria-disabled', 'true');

        const delay = reduceMotion.matches ? 120 : 900;
        window.setTimeout(() => {
            window.location.href = 'game/index.html';
        }, delay);
    };

    playBtn.addEventListener('click', launch);

    document.addEventListener('keydown', (event) => {
        if (launching || !revealed) return;
        if (event.key !== 'Enter' && event.key !== ' ') return;
        if (event.target.closest('a, button')) return;
        event.preventDefault();
        launch();
    });

    generateParticles();
})();
