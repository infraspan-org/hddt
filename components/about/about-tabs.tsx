'use client';

import { Box, Center, Stack, Tabs } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';

export type AboutTabItem = { key: string; title: string; image: string | null; content: React.ReactNode };

export function AboutTabs({ items }: { items: AboutTabItem[] }) {
  return (
    <Tabs.Root defaultValue={items[0]?.key} mt="8" lazyMount>
      <Tabs.List overflowX="auto" overflowY="hidden">
        {items.map((item, index) => (
          <Tabs.Trigger key={item.key} value={item.key} gap="3" flexShrink={0} fontSize={{ base: 'md', md: 'lg' }}>
            <Center boxSize="6" rounded="full" bg="gray.muted" fontSize="sm" fontWeight="bold">
              {index + 1}
            </Center>
            {item.title}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {items.map((item) => (
        <Tabs.Content key={item.key} value={item.key} pt="6">
          <Stack gap="6" maxW="4xl">
            {item.image && (
              <Box position="relative" aspectRatio="wide" rounded="xl" overflow="hidden" bg="bg.emphasized">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 64em) 896px, 100vw"
                  style={{ objectFit: 'cover' }}
                />
              </Box>
            )}
            {item.content}
          </Stack>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
