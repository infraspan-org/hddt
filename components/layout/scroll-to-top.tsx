'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// Next.js keeps the scroll position when part of the new page is still in view; every new page starts at the top instead,
// or at the section named in the URL hash.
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
    // A link to a section of the new page (e.g. /projects#all-projects) lands on that section
    const target = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
