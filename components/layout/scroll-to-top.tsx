'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const pageKey = () => window.location.pathname + window.location.search;

// Next.js keeps the scroll position when part of the new page is still in view; every new page starts at the top instead,
// then smoothly scrolls to the section named in the URL hash, if any.
// Back/forward return to where you were on that page. The browser can't do this itself: it restores the position
// before Next.js has shown the page again, so a long page comes back clamped to the height of the one you left.
export function ScrollToTop() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const fromHistory = useRef(false);
  const positions = useRef(new Map<string, number>());

  useEffect(() => {
    const onPopState = () => {
      fromHistory.current = true;
    };
    // Skipped during back/forward, when the browser's own (clamped) restore would overwrite the saved position
    const onScroll = () => {
      if (!fromHistory.current) positions.current.set(pageKey(), window.scrollY);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (fromHistory.current) {
      fromHistory.current = false;
      const saved = positions.current.get(pageKey());
      if (saved === undefined) return;
      window.scrollTo({ top: saved, left: 0, behavior: 'instant' });
      // Again after layout settles, in case the page was still growing
      const frame = requestAnimationFrame(() => window.scrollTo({ top: saved, left: 0, behavior: 'instant' }));
      return () => cancelAnimationFrame(frame);
    }
    // A link to a section of the new page (e.g. /projects#all-projects) glides down to that section from the top
    const target = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth' }));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
