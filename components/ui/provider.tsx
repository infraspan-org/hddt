'use client';

import { ChakraProvider } from '@chakra-ui/react';
import { ThemeProvider, type ThemeProviderProps } from 'next-themes';
import { system } from '@/theme/system';
import { EmotionRegistry } from './emotion-registry';
import { Toaster } from './toaster';

export function Provider(props: ThemeProviderProps) {
  return (
    <EmotionRegistry>
      <ThemeProvider attribute="class" defaultTheme="system" {...props}>
        <ChakraProvider value={system}>
          {props.children}
          <Toaster />
        </ChakraProvider>
      </ThemeProvider>
    </EmotionRegistry>
  );
}
