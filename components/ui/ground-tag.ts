// Shared look of the ground condition tags, softer in dark mode
export const groundTagProps = {
  variant: 'subtle',
  colorPalette: 'yellow',
  bg: { base: 'yellow.100', _dark: 'yellow.900' },
  color: { base: 'yellow.800', _dark: 'yellow.200' },
  fontWeight: 'bold',
} as const;

// How a ground condition is written on its tag: "MIXED GROUND" or "mixed ground" -> "Mixed ground"
export const groundLabel = (value: string, lang: string) =>
  value.charAt(0).toLocaleUpperCase(lang) + value.slice(1).toLocaleLowerCase(lang);
