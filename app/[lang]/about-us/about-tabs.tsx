'use client';

import { Box, Card, Flex, Skeleton, SkeletonText, Tabs, Text } from '@chakra-ui/react';

export type AboutTab = { key: string; title: string; content: string };

// Shown while the tabs load: three card-sized placeholders in the same responsive layout
export function AboutTabsSkeleton() {
  return (
    <Flex direction="column" align="stretch" gap={{ base: 4, md: 6 }}>
      <Flex direction="row" gap={{ base: '2', md: '3.5' }} flexShrink={0} w="full">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} h="36" flex="1" borderRadius="l3" />
        ))}
      </Flex>
      <SkeletonText noOfLines={3} rootProps={{ flex: '1', minW: '0' }} />
    </Flex>
  );
}

// A row of tabs above the content
export function AboutTabs({ tabs }: { tabs: AboutTab[] }) {
  const orientation = 'horizontal';
  if (tabs.length === 0) return null;
  return (
    <Tabs.Root
      defaultValue={tabs[0].key}
      orientation={orientation}
      variant="plain"
      display="flex"
      flexDirection="column"
      alignItems="stretch"
      gap={{ base: 4, md: 6 }}
      w="full"
    >
      <Tabs.List
        display={{ base: 'grid', md: 'flex' }}
        gridTemplateColumns="repeat(2, minmax(0, 1fr))"
        flexDirection="row"
        gap={{ base: '2', md: '3.5' }}
        flexShrink={0}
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
            flex="1"
            minW="0"
            alignItems="stretch"
            justifyContent="flex-start"
            textAlign="start"
          >
            <Card.Root
              cursor="pointer"
              borderWidth="2px"
              _selected={{ borderColor: 'brand.solid', bg: 'brand.subtle' }}
            >
              <Card.Body gap={{ base: '2', md: '6' }} p={{ base: '3', md: '5' }}>
                <Text fontSize={{ base: 'sm', md: 'xl' }} fontWeight="medium">
                  {index + 1}
                </Text>
                <Card.Title asChild fontSize={{ base: 'sm', md: 'xl' }} fontWeight="bold">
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
