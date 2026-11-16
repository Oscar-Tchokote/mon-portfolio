/**
 * Anchors of the one-page landing, in display order.
 */
export const SECTION_IDS = ['a-propos', 'projets', 'services', 'blog', 'contact'];

const CONTACT_PREFILL_EVENT = 'contact:prefill';

/**
 * Smoothly scroll to a landing section and reflect it in the URL hash.
 */
export function scrollToSection(id) {
    const element = document.getElementById(id);
    if (!element) {
        return false;
    }
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(window.history.state, '', `#${id}`);
    return true;
}

/**
 * Scroll to the section named in the URL hash once the page has its final height.
 * Fonts and images load after the first render and push sections down, so the
 * position is corrected again when they are ready (unless the visitor scrolled).
 */
export function scrollToHashWhenReady() {
    const id = window.location.hash.slice(1);
    if (!id || !document.getElementById(id)) {
        return () => {};
    }

    let cancelled = false;
    const cancel = () => {
        cancelled = true;
    };
    const align = () => {
        const element = document.getElementById(id);
        if (!cancelled && element) {
            element.scrollIntoView({ behavior: 'instant', block: 'start' });
        }
    };

    window.addEventListener('wheel', cancel, { passive: true, once: true });
    window.addEventListener('touchmove', cancel, { passive: true, once: true });
    window.addEventListener('keydown', cancel, { once: true });

    requestAnimationFrame(align);
    document.fonts?.ready.then(align);
    if (document.readyState === 'complete') {
        setTimeout(align, 300);
    } else {
        window.addEventListener('load', () => setTimeout(align, 100), { once: true });
    }

    return () => {
        cancel();
        window.removeEventListener('wheel', cancel);
        window.removeEventListener('touchmove', cancel);
        window.removeEventListener('keydown', cancel);
    };
}

/**
 * Fill the contact form subject/message, then scroll to it.
 */
export function prefillContact(subject, message = '') {
    window.dispatchEvent(new CustomEvent(CONTACT_PREFILL_EVENT, { detail: { subject, message } }));
    scrollToSection('contact');
}

export function onContactPrefill(callback) {
    const handler = (event) => callback(event.detail);
    window.addEventListener(CONTACT_PREFILL_EVENT, handler);
    return () => window.removeEventListener(CONTACT_PREFILL_EVENT, handler);
}
