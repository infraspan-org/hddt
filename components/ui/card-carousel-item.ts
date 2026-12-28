const gap = '1rem';

// Spread on each card of a CardCarousel. Phones: one card plus a quarter of the next one. Wider screens: two, then three.
// Lives outside the client module because server components can't read plain values exported from one.
export const carouselItemProps = {
  flex: '0 0 auto',
  flexShrink: 0,
  minW: { base: '16rem', md: '18rem' },
  scrollSnapAlign: 'start',
  w: {
    base: `calc(75% - ${gap})`,
    md: `calc((100% - ${gap}) / 2)`,
    lg: `calc((100% - 2 * ${gap}) / 3)`,
  },
} as const;
