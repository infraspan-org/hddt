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

    // Layout is measured only here, never while scrolling. Scrolling then just writes a transform, which Safari
    // can composite without re-laying out the page.
    let target = { left: 0, top: 0, scale: 1 };
    let start = { left: 0, top: 0 };
    let width = window.innerWidth;
    const measure = () => {
      const navRect = nav.getBoundingClientRect();
      const slotRect = slotEl.getBoundingClientRect();
      target = { left: navRect.left, top: navRect.top, scale: navRect.width / slotRect.width };
      start = { left: slotRect.left, top: slotRect.top + window.scrollY };
      logoEl.style.width = `${slotRect.width}px`;
    };

    const update = () => {
      // 1 while the hero logo is at rest in the hero, 0 once it has reached the navbar. It never moves slower
      // than the page, so it can't lag behind into the heading below it.
      const distance = start.top - target.top;
      const scrolled = Math.max(0, window.scrollY);
      const progress = distance > 0 ? 1 - clamp(scrolled / distance) : 0;
      const x = lerp(target.left, start.left, progress);
      const y = lerp(target.top, start.top - scrolled, progress);
      logoEl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${lerp(target.scale, 1, progress)})`;
      logoEl.style.visibility = 'visible';
    };
    const onResize = () => {
      // Safari fires resize as its toolbar collapses while scrolling; only a width change needs a re-measure
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      measure();
      update();
    };

    measure();
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', onResize);
      delete document.body.dataset.heroLogo;
    };
  }, []);

  return (
    <>
      <Box ref={slot} w="min(90vw, 36rem)" aspectRatio="600 / 92" aria-hidden />
      <Box
        asChild
        position="fixed"
        top="0"
        left="0"
        zIndex="banner"
        style={{ visibility: 'hidden', transformOrigin: '0 0', willChange: 'transform' }}
      >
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
