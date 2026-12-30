'use client';

import { Badge, Button, Heading, VStack } from '@chakra-ui/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LuHouse } from 'react-icons/lu';
import { defaultLocale, hasLocale } from '@/lib/i18n';

export type ErrorCopy = { title: string; button: string };

// Error pages sit outside the language params, so the language comes from the first path segment.
// `copy` has an entry per language; English is the fallback.
export function ErrorPage({ code, copy }: { code: string; copy: Record<string, ErrorCopy> }) {
  const segment = usePathname().split('/')[1];
  const lang = hasLocale(segment) ? segment : defaultLocale;
  const { title, button } = copy[lang] ?? copy[defaultLocale];

  return (
    <VStack as="main" minH="100vh" justify="center" gap="6" p={{ base: '6', md: '32' }} align="flex-start">
      <Badge colorPalette="accent" variant="solid" size="lg" rounded="full" px="4">
        {code}
      </Badge>
      <Heading as="h1" fontSize={{ base: '5xl', md: '7xl' }} maxW="3xl" mb="12">
        {title}
      </Heading>
      <Button asChild colorPalette="brand" size="lg">
        <Link href={`/${lang}`}>
          <LuHouse />
          {button}
        </Link>
      </Button>
    </VStack>
  );
}
