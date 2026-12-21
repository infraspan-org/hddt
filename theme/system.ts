import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { accent, brand, gray, secondary } from './colors';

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
    focusRing: { value: { _light: c(500), _dark: c(400) } },
    border: { value: { _light: c(500), _dark: c(400) } },
  };
};

// `md` keeps Chakra's default 6px; buttons use it (see the button recipe below)
const squareRadii = Object.fromEntries(
  ['2xs', 'xs', 'sm', 'lg', 'xl', '2xl', '3xl', '4xl'].map((k) => [k, { value: '0px' }])
);

const config = defineConfig({
  globalCss: {
    body: { bg: 'bg', color: 'fg' },
    // No scrolling the page behind the loading screen (components/loading-screen.tsx)
    'html:has(#loading-screen[aria-busy="true"])': { overflow: 'hidden' },
    'h1, h2, h3, h4, h5, h6': { fontFamily: 'heading', fontWeight: 'bold' },
  },
  theme: {
    recipes: {
      button: { base: { borderRadius: 'md' } },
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
        gray: toTokens(gray),
      },
      radii: squareRadii,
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
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
