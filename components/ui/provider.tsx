'use client';

import { ChakraProvider } from '@chakra-ui/react';
import { ThemeProvider, useTheme, type ThemeProviderProps } from 'next-themes';
import { Button } from '@chakra-ui/react';
import { system } from '@/theme/system';
import { EmotionRegistry } from './emotion-registry';

export function Provider(props: ThemeProviderProps) {
  return (
    <EmotionRegistry>
      <ThemeProvider attribute="class" defaultTheme="system" disableTransitionOnChange {...props}>
        <ChakraProvider value={system}>{props.children}</ChakraProvider>
      </ThemeProvider>
    </EmotionRegistry>
  );
}

export function ColorModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      size="sm"
      variant="outline"
      aria-label="Toggle color mode"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
    </Button>
  );
}
