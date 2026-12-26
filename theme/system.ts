import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { accent, brand, secondary } from './colors';

const toTokens = (scale: Record<string, string>) =>
  Object.fromEntries(Object.entries(scale).map(([k, value]) => [k, { value }]));

type Step = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

// Builds Chakra's semantic colour set for a palette. `solid` and `fg` are [light, dark] steps.
const palette = (name: string, o: { solid: [Step, Step]; fg: [Step, Step]; contrast: string }) => {
  const c = (step: Step) => `{colors.${name}.${step}}`;
  return {
    contrast: { value: o.contrast },
    fg: { value: { _light: c(o.fg[0]), _dark: c(o.fg[1]) } },
    subtle: { value: { _light: c(100), _dark: c(900) } },
    muted: { value: { _light: c(200), _dark: c(800) } },
    emphasized: { value: { _light: c(300), _dark: c(700) } },
    solid: { value: { _light: c(o.solid[0]), _dark: c(o.solid[1]) } },
    focusRing: { value: '{colors.focus}' },
    border: { value: { _light: c(500), _dark: c(400) } },
  };
};

// Every radius step is 6px (Chakra's `md`), so components share one corner size; `full` stays round
const uniformRadii = Object.fromEntries(
  ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].map((k) => [k, { value: '6px' }])
);

const config = defineConfig({
  globalCss: {
    html: {
      scrollBehavior: 'smooth',
      // Keeps anchor targets clear of the fixed navbar
      scrollPaddingTop: '20',
      '@media (prefers-reduced-motion: reduce)': { scrollBehavior: 'auto' },
    },
    body: { bg: { base: 'white', _dark: 'gray.900' }, color: 'fg' },
    ':focus-visible': { outlineColor: 'focus' },
    'h1, h2, h3, h4, h5, h6': {
      fontFamily: 'heading',
      fontWeight: 'bold',
      letterSpacing: '-.045em',
      lineHeight: '1.04',
    },
    p: {
      lineHeight: '1.19',
    },
  },
  theme: {
    slotRecipes: {
      card: {
        slots: ['root', 'header', 'body', 'footer', 'title', 'description'],
        variants: {
          variant: {
            // In dark mode subtle cards look like outline cards
            subtle: {
              root: {
                bg: { base: 'bg.muted', _dark: 'bg.panel' },
                borderWidth: '1px',
                borderColor: { base: 'transparent', _dark: 'border' },
              },
            },
          },
        },
      },
    },
    // Used by the loading screen (components/loading-screen.tsx)
    keyframes: {
      loadingTextCycle: {
        '0%': { transform: 'translateY(100%)', opacity: '0', filter: 'blur(4px)' },
        '10%, 45%': { transform: 'translateY(0)', opacity: '1', filter: 'blur(0)' },
        '55%, 100%': { transform: 'translateY(-100%)', opacity: '0', filter: 'blur(4px)' },
      },
    },
    tokens: {
      colors: {
        brand: toTokens(brand),
        secondary: toTokens(secondary),
        accent: toTokens(accent),
      },
      radii: { ...uniformRadii, tiny: { value: '2px' } },
      fonts: {
        heading: { value: 'var(--font-heading), Arial, Helvetica, sans-serif' },
        body: { value: 'var(--font-body), Arial, Helvetica, sans-serif' },
        mono: { value: 'var(--font-mono), ui-monospace, monospace' },
      },
    },
    semanticTokens: {
      radii: {
        l1: { value: '{radii.xs}' },
        l2: { value: '{radii.sm}' },
        l3: { value: '{radii.lg}' },
      },
      colors: {
        // Used by colorPalette="brand" / "secondary" / "accent" on Button, Badge, etc.
        brand: palette('brand', { solid: [600, 600], fg: [700, 400], contrast: 'white' }),
        secondary: palette('secondary', { solid: [700, 600], fg: [700, 300], contrast: 'white' }),
        // White on #e74a42 is only 3.9:1, so accent buttons use black text.
        accent: palette('accent', { solid: [500, 500], fg: [700, 300], contrast: 'black' }),
        bg: {
          DEFAULT: { value: { _light: 'white', _dark: '{colors.gray.900}' } },
          subtle: { value: { _light: '{colors.gray.50}', _dark: '{colors.gray.800}' } },
        },
        // Every focus outline is blue, whatever the component's colour palette
        focus: { value: { _light: '{colors.blue.600}', _dark: '{colors.blue.400}' } },
        gray: { focusRing: { value: '{colors.focus}' } },
        red: { focusRing: { value: '{colors.focus}' } },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
