'use client';

import { Box, Card, Flex, Skeleton, SkeletonText, Tabs, Text, useBreakpointValue } from '@chakra-ui/react';

export type AboutTab = { key: string; title: string; content: string };

// Shown while the tabs load: three card-sized placeholders in the same responsive layout
export function AboutTabsSkeleton() {
  return (
    <Flex
      direction={{ base: 'row', md: 'column' }}
      align={{ base: 'flex-start', md: 'stretch' }}
      gap={{ base: 4, md: 6 }}
    >
      <Flex
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: '3', md: '3.5' }}
        flexShrink={0}
        w={{ base: '2/5', md: 'full' }}
      >
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} h="36" flex={{ md: '1' }} borderRadius="l3" />
        ))}
      </Flex>
      <SkeletonText noOfLines={3} rootProps={{ flex: '1', minW: '0' }} />
    </Flex>
  );
}

// Stacked on the left on mobile, a row above the content from `md` up
export function AboutTabs({ tabs }: { tabs: AboutTab[] }) {
  const orientation =
    useBreakpointValue<'vertical' | 'horizontal'>({ base: 'vertical', md: 'horizontal' }) ?? 'vertical';
  if (tabs.length === 0) return null;
  return (
    <Tabs.Root
      defaultValue={tabs[0].key}
      orientation={orientation}
      variant="plain"
      display="flex"
      flexDirection={{ base: 'row', md: 'column' }}
      alignItems={{ base: 'flex-start', md: 'stretch' }}
      gap={{ base: 4, md: 6 }}
      w="full"
    >
      <Tabs.List
        flexDirection={{ base: 'column', md: 'row' }}
        gap={{ base: '3', md: '3.5' }}
        flexShrink={0}
        maxW={{ base: '2/5', md: 'none' }}
        p="0"
        bg="transparent"
      >
        {tabs.map((tab, index) => (
          <Tabs.Trigger
            key={tab.key}
            value={tab.key}
            asChild
            p="0"
            h="auto"
            flex={{ md: '1' }}
            alignItems="stretch"
            justifyContent="flex-start"
            textAlign="start"
          >
            <Card.Root
              cursor="pointer"
              borderWidth="2px"
              _selected={{ borderColor: 'brand.solid', bg: 'brand.subtle' }}
            >
              <Card.Body gap="6">
                <Text fontSize="xl" fontWeight="medium">
                  {index + 1}
                </Text>
                <Card.Title asChild fontSize="xl" fontWeight="bold">
                  <h3>{tab.title}</h3>
                </Card.Title>
              </Card.Body>
            </Card.Root>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Content key={tab.key} value={tab.key} flex="1" minW="0" p="0">
          <Box asChild fontSize="md">
            <p>{tab.content}</p>
          </Box>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
