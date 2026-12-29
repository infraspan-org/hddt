'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// Next.js keeps the scroll position when part of the new page is still in view; every new page starts at the top instead,
// then smoothly scrolls to the section named in the URL hash, if any.
// Back/forward keep the browser's restored position, and every new page starts at the top.
export function ScrollToTop() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const fromHistory = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      fromHistory.current = true;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (fromHistory.current) {
      fromHistory.current = false;
      return;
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
