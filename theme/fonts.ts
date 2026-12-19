import { Geist, Geist_Mono } from 'next/font/google';

// Swap fonts per client here (any next/font/google or next/font/local font).
// Keep the `variable` names; theme/system.ts maps them to the heading/body/mono tokens.
export const bodyFont = Geist({ variable: '--font-body', subsets: ['latin'] });
export const headingFont = Geist({ variable: '--font-heading', subsets: ['latin'] });
export const monoFont = Geist_Mono({ variable: '--font-mono', subsets: ['latin'] });

export const fontVariables = [bodyFont, headingFont, monoFont].map((f) => f.variable).join(' ');

// For self-hosted files: import localFont from 'next/font/local' and put the files in theme/fonts/.
