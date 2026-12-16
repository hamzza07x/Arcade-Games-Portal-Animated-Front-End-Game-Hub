/* ==========================================================================
   Arcade Games Portal — shared touch controls
   Virtual stick, D-pad, action button and shift buttons. All controls use
   pointer events with capture so multi-touch works on real phones.
   ========================================================================== */

(() => {
    'use strict';

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    const capture = (element, pointerId) => {
        try {
            element.setPointerCapture?.(pointerId);
        } catch (error) {
            /* Capture can fail for synthetic or interrupted pointers. */
        }
    };

    const joystick = (host, options = {}) => {
        if (!host) return { vector: { x: 0, y: 0 }, destroy() {} };
        const element = document.createElement('div');
        element.className = `gs-touch__stick${options.small ? ' gs-touch__stick-small' : ''}`;
        element.setAttribute('role', 'group');
        element.setAttribute('aria-label', options.label || 'Movement stick');
        element.innerHTML = '<span class="gs-touch__knob" aria-hidden="true"></span>';
        host.appendChild(element);

        const knob = element.querySelector('.gs-touch__knob');
        const vector = { x: 0, y: 0 };
        let activePointer = null;
        let radius = 38;

        const update = (event) => {
            const rect = element.getBoundingClientRect();
            radius = rect.width * .36;
            const x = event.clientX - (rect.left + rect.width / 2);
            const y = event.clientY - (rect.top + rect.height / 2);
            const distance = Math.hypot(x, y);
            const scale = distance > radius ? radius / distance : 1;
            const px = clamp(x * scale, -radius, radius);
            const py = clamp(y * scale, -radius, radius);
            knob.style.setProperty('--stick-x', `${px.toFixed(1)}px`);
            knob.style.setProperty('--stick-y', `${py.toFixed(1)}px`);
            const nx = px / radius;
            const ny = py / radius;
            vector.x = Math.abs(nx) < .16 ? 0 : nx;
            vector.y = Math.abs(ny) < .16 ? 0 : -ny;
        };

        const release = (event) => {
            if (activePointer !== null && event && event.pointerId !== activePointer) return;
            activePointer = null;
            vector.x = 0;
            vector.y = 0;
            knob.style.setProperty('--stick-x', '0px');
            knob.style.setProperty('--stick-y', '0px');
            element.classList.remove('is-held');
        };

        element.addEventListener('pointerdown', (event) => {
            if (activePointer !== null) return;
            activePointer = event.pointerId;
            element.classList.add('is-held');
            capture(element, event.pointerId);
            update(event);
            event.preventDefault();
        });
        element.addEventListener('pointermove', (event) => {
            if (event.pointerId !== activePointer) return;
            update(event);
            event.preventDefault();
        });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
            element.addEventListener(type, release);
        });

        return {
            element,
            vector,
            destroy() {
                element.remove();
            }
        };
    };

    const dpad = (host, options = {}) => {
        if (!host) return { vector: { x: 0, y: 0 }, destroy() {} };
        const icons = {
            up: '<path d="m5 14 7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
            down: '<path d="m5 10 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
            left: '<path d="M14 5 7 12l7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
            right: '<path d="m10 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
        };
        const element = document.createElement('div');
        element.className = 'gs-touch__dpad';
        element.setAttribute('role', 'group');
        element.setAttribute('aria-label', options.label || 'Direction pad');
        element.innerHTML = Object.keys(icons).map((direction) => `
            <button type="button" data-dir="${direction}" aria-label="${direction}">
                <svg viewBox="0 0 24 24" aria-hidden="true">${icons[direction]}</svg>
            </button>`).join('');
        host.appendChild(element);

        const held = new Set();
        const vector = { x: 0, y: 0 };
        const sync = () => {
            vector.x = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
            vector.y = (held.has('up') ? 1 : 0) - (held.has('down') ? 1 : 0);
        };

        const press = (button, event) => {
            const direction = button.getAttribute('data-dir');
            held.add(direction);
            button.classList.add('is-held');
            capture(button, event.pointerId);
            sync();
            event.preventDefault();
        };

        const releaseButton = (button) => {
            held.delete(button.getAttribute('data-dir'));
            button.classList.remove('is-held');
            sync();
        };

        element.querySelectorAll('[data-dir]').forEach((button) => {
            button.addEventListener('pointerdown', (event) => press(button, event));
            ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
                button.addEventListener(type, () => releaseButton(button));
            });
        });

        return {
            element,
            vector,
            destroy() {
                element.remove();
            }
        };
    };

    const action = (host, options = {}) => {
        if (!host) return { element: null, destroy() {} };
        const element = document.createElement('div');
        element.className = 'gs-touch__pad gs-touch__jump';
        element.setAttribute('role', 'button');
        element.setAttribute('tabindex', '0');
        element.setAttribute('aria-label', options.label || 'Action');
        element.innerHTML = `
            ${options.icon || '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 15 7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
            <span>${options.text || 'Action'}</span>`;
        host.appendChild(element);

        let down = false;
        const press = (event) => {
            if (down) return;
            down = true;
            element.classList.add('is-held');
            capture(element, event.pointerId);
            options.onPress?.();
            event.preventDefault();
        };
        const release = (event) => {
            if (!down) return;
            down = false;
            element.classList.remove('is-held');
            options.onRelease?.();
            if (event) event.preventDefault();
        };
        element.addEventListener('pointerdown', press);
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
            element.addEventListener(type, release);
        });
        element.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') press(event);
        });
        element.addEventListener('keyup', (event) => {
            if (event.key === 'Enter' || event.key === ' ') release(event);
        });

        return {
            element,
            isHeld: () => down,
            destroy() {
                element.remove();
            }
        };
    };

    const shiftPad = (host, options = {}) => {
        if (!host) return { element: null, destroy() {} };
        const element = document.createElement('div');
        element.className = 'gs-touch__shift';
        element.setAttribute('role', 'group');
        element.setAttribute('aria-label', options.label || 'Gravity controls');
        element.innerHTML = `
            <button type="button" data-shift="left" aria-label="Rotate gravity left">${options.leftText || '↺'}</button>
            <button type="button" data-shift="right" aria-label="Rotate gravity right">${options.rightText || '↻'}</button>`;
        host.appendChild(element);

        const press = (button, event) => {
            button.classList.add('is-held');
            capture(button, event.pointerId);
            options.onShift?.(button.getAttribute('data-shift'));
            event.preventDefault();
        };
        const release = (button) => button.classList.remove('is-held');

        element.querySelectorAll('[data-shift]').forEach((button) => {
            button.addEventListener('pointerdown', (event) => press(button, event));
            ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
                button.addEventListener(type, () => release(button));
            });
        });

        return {
            element,
            destroy() {
                element.remove();
            }
        };
    };

    const hint = (host, text) => {
        if (!host || !text) return null;
        const element = document.createElement('div');
        element.className = 'gs-touch__hint';
        element.textContent = text;
        host.appendChild(element);
        return element;
    };

    window.ArcadeTouch = {
        joystick,
        dpad,
        action,
        shiftPad,
        hint
    };
})();
