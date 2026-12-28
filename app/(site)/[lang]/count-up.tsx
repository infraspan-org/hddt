'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

const DURATION = 1800;

// Counts from 0 to `value` once scrolled into view. The server renders the final value, so there's no flash without JS.
export function CountUp({ value, lang }: { value: number; lang: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => Math.round(n).toLocaleString(lang);

  useLayoutEffect(() => {
    if (ref.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ref.current.textContent = format(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min((now - start) / DURATION, 1);
          el.textContent = format(value * (1 - Math.pow(1 - progress, 3)));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span ref={ref}>{format(value)}</span>;
}
