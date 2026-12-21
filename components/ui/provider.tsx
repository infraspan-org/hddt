'use client';

import { ChakraProvider } from '@chakra-ui/react';
import { ThemeProvider, type ThemeProviderProps } from 'next-themes';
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
