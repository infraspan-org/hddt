'use client';

import { Box } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

// A big logo in the hero that shrinks and travels up into the navbar logo's place as the page scrolls.
// The visible logo is a fixed copy; the navbar's own logo is hidden (see globals.css) while this is mounted.
export function HeroLogo({ href, label }: { href: string; label: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const nav = document.getElementById('nav-logo');
    const slotEl = slot.current;
    const logoEl = logo.current;
    if (!nav || !slotEl || !logoEl) return;

    document.body.dataset.heroLogo = '';
    let frame = 0;

    const update = () => {
      const target = nav.getBoundingClientRect();
      const start = slotEl.getBoundingClientRect();
      // 1 while the hero logo is at rest in the hero, 0 once it has reached the navbar. It never moves slower
      // than the page, so it can't lag behind into the heading below it.
      const distance = start.top + window.scrollY - target.top;
      const progress = distance > 0 ? clamp((start.top - target.top) / distance) : 0;
      const width = lerp(target.width, start.width, progress);
      logoEl.style.width = `${width}px`;
      logoEl.style.transform = `translate(${lerp(target.left, start.left, progress)}px, ${lerp(target.top, start.top, progress)}px)`;
      logoEl.style.visibility = 'visible';
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      delete document.body.dataset.heroLogo;
    };
  }, []);

  return (
    <>
      <Box ref={slot} w="min(90vw, 36rem)" aspectRatio="600 / 92" aria-hidden />
      <Box asChild position="fixed" top="0" left="0" zIndex="banner" style={{ visibility: 'hidden' }}>
        <Link ref={logo} href={href} aria-label={label}>
          <Image
            src="/logo.png"
            alt="HDDT International"
            width={600}
            height={92}
            preload
            sizes="(min-width: 36em) 576px, 90vw"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </Link>
      </Box>
    </>
  );
}
