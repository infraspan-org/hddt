'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// Next.js keeps the scroll position when part of the new page is still in view; every new page starts at the top instead.
// Back/forward keep the browser's restored position. Links with a hash (e.g. #capability-3) also start at the top,
// and the target section scrolls itself into view once its content has loaded.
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
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
