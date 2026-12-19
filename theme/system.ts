import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { accent, brand } from './colors';

const toTokens = (scale: Record<string, string>) =>
  Object.fromEntries(Object.entries(scale).map(([k, value]) => [k, { value }]));

const squareRadii = Object.fromEntries(
  ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'].map((k) => [k, { value: '0px' }])
);

const config = defineConfig({
  globalCss: {
    body: { bg: 'bg', color: 'fg' },
    'h1, h2, h3, h4, h5, h6': { fontFamily: 'heading', fontWeight: 'bold' },
  },
  theme: {
    tokens: {
      colors: { brand: toTokens(brand), accent: toTokens(accent) },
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
        l3: { value: '{radii.md}' },
      },
      colors: {
        // Used by colorPalette="brand" / "accent" on Button, Badge, etc.
        brand: {
          contrast: { value: { _light: 'white', _dark: 'white' } },
          fg: { value: { _light: '{colors.brand.700}', _dark: '{colors.brand.300}' } },
          subtle: { value: { _light: '{colors.brand.100}', _dark: '{colors.brand.900}' } },
          muted: { value: { _light: '{colors.brand.200}', _dark: '{colors.brand.800}' } },
          emphasized: { value: { _light: '{colors.brand.300}', _dark: '{colors.brand.700}' } },
          solid: { value: { _light: '{colors.brand.800}', _dark: '{colors.brand.600}' } },
          focusRing: { value: { _light: '{colors.brand.500}', _dark: '{colors.brand.400}' } },
          border: { value: { _light: '{colors.brand.500}', _dark: '{colors.brand.400}' } },
        },
        accent: {
          contrast: { value: { _light: 'black', _dark: 'black' } },
          fg: { value: { _light: '{colors.accent.700}', _dark: '{colors.accent.300}' } },
          subtle: { value: { _light: '{colors.accent.100}', _dark: '{colors.accent.900}' } },
          muted: { value: { _light: '{colors.accent.200}', _dark: '{colors.accent.800}' } },
          emphasized: { value: { _light: '{colors.accent.300}', _dark: '{colors.accent.700}' } },
          solid: { value: { _light: '{colors.accent.500}', _dark: '{colors.accent.400}' } },
          focusRing: { value: { _light: '{colors.accent.500}', _dark: '{colors.accent.400}' } },
          border: { value: { _light: '{colors.accent.500}', _dark: '{colors.accent.400}' } },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
