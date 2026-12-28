'use client';

import { useEffect } from 'react';

const keyframes = [
  { opacity: 0, transform: 'translateY(60px)' },
  { opacity: 1, transform: 'translateY(0)' },
];

// Makes the direct children of every `[data-reveal-root]` (see Section) fade in and rise into place the first
// time they scroll into view. It uses the Web Animations API, which leaves the DOM attributes alone so React can
// still hydrate, and the page stays readable without JavaScript.
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Held strongly so a paused animation can't be garbage collected while it waits
    const waiting = new Map<Element, Animation>();
    const seen = new WeakSet<Element>();

    const check = () => {
      const line = window.innerHeight * 0.92;
      waiting.forEach((animation, el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top >= line) return;
        waiting.delete(el);
        // Scrolled past without being seen: show it without animating
        if (rect.bottom < 0) animation.cancel();
        else animation.play();
      });
    };

    const scan = () => {
      document.querySelectorAll('[data-reveal-root] > *').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // Already on screen (or scrolled past): leave it visible
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        const animation = el.animate(keyframes, {
          duration: 1600,
          easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
          fill: 'backwards',
        });
        animation.pause();
        waiting.set(el, animation);
      });
    };

    scan();
    // Pages stream in and navigate on the client, so new content appears after mount
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      mo.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      waiting.forEach((animation) => animation.cancel());
      waiting.clear();
    };
  }, []);

  return null;
}
