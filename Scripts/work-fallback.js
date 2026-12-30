(function () {
    if (window.location.pathname.replace(/\/+$/, '') !== '/work') return;

    const projects = [
        {
            href: '/work/sparkle-in-technology',
            image: '/photos/work/sparkle-in-technology.webp',
            name: 'Sparkle In Technology'
        },
        {
            href: '/work/bauhinia-cpa',
            image: '/photos/work/bauhinia-cpa.webp',
            name: 'Bauhinia CPA'
        },
        {
            href: '/work/muse',
            image: '/photos/work/muse.webp',
            name: 'MUSE'
        }
    ];

    function hasWebGL2() {
        try {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('webgl2');
            if (!context) return false;
            const loseContext = context.getExtension('WEBGL_lose_context');
            if (loseContext) loseContext.loseContext();
            return true;
        } catch (error) {
            return false;
        }
    }

    // The wall is drawn with GLSL ES 3.00 / WebGL2. Safari reports a working
    // WebGL2 context but the scene comes out as an empty black area, so a plain
    // "does WebGL2 exist" check is not enough there: Safari gets the static
    // wall instead. ?wall=canvas forces the real wall, ?wall=fallback forces
    // this grid, so both paths stay testable.
    function needsFallback() {
        try {
            if (!hasWebGL2()) return true;
            const ua = navigator.userAgent || '';
            const chromium = /Chrome|Chromium|Chromedriver|Edg|OPR|CriOS|FxiOS|Android/.test(ua);
            return /AppleWebKit/.test(ua) && !chromium;
        } catch (error) {
            return true;
        }
    }

    const wallMode = new URLSearchParams(window.location.search).get('wall');
    const useFallback = wallMode === 'fallback' || (wallMode !== 'canvas' && needsFallback());
    if (!useFallback) return;

    function findWall() {
        return Array.from(document.querySelectorAll('main section div')).find((element) => {
            return element.classList.contains('relative')
                && element.classList.contains('w-screen')
                && Array.from(element.classList).some((name) => name.startsWith('aspect-'));
        });
    }

    function createFallback() {
        const fallback = document.createElement('nav');
        fallback.className = 'aero-work-fallback';
        fallback.setAttribute('aria-label', 'Selected work projects');

        projects.forEach((project) => {
            const link = document.createElement('a');
            link.className = 'aero-work-fallback__card';
            link.href = project.href;

            const image = document.createElement('img');
            image.src = project.image;
            image.alt = project.name;
            image.loading = 'lazy';
            image.decoding = 'async';

            const name = document.createElement('span');
            name.textContent = project.name;

            link.append(image, name);
            fallback.append(link);
        });

        return fallback;
    }

    function installFallback() {
        const wall = findWall();
        if (!wall) return;

        wall.classList.add('aero-work-fallback-active');
        if (!wall.querySelector('.aero-work-fallback')) {
            wall.append(createFallback());
        }
    }

    function watchForWall() {
        installFallback();
        const observer = new MutationObserver(installFallback);
        observer.observe(document.documentElement, { childList: true, subtree: true });
        window.setTimeout(() => {
            installFallback();
            observer.disconnect();
        }, 5000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', watchForWall, { once: true });
    } else {
        watchForWall();
    }
})();
