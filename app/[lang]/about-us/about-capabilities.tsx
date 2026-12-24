import { Box, Flex, Tabs } from '@chakra-ui/react';
import Image from 'next/image';

export type AboutCapability = { title: string; image?: string | null; content: React.ReactNode };

export function AboutCapabilities({ capabilities }: { capabilities: AboutCapability[] }) {
  if (capabilities.length === 0) return null;
  return (
    <Tabs.Root defaultValue="0" variant="line" colorPalette="secondary" lazyMount>
      <Tabs.List overflowX="auto" overflowY="hidden" flexWrap="nowrap" css={{ scrollbarWidth: 'none' }}>
        {capabilities.map((capability, index) => (
          <Tabs.Trigger key={index} value={String(index)} flexShrink={0} fontSize={{ base: 'md', md: 'lg' }}>
            {capability.title}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {capabilities.map((capability, index) => (
        <Tabs.Content key={index} value={String(index)} px="0" pt={{ base: 6, md: 8 }}>
          <Flex direction={{ base: 'column', md: 'row' }} gap={{ base: 6, md: 10 }} align={{ md: 'flex-start' }}>
            {capability.image && (
              <Box
                position="relative"
                flex="1"
                w="full"
                aspectRatio="wide"
                rounded="lg"
                overflow="hidden"
                bg="bg.emphasized"
              >
                <Image
                  src={capability.image}
                  alt=""
                  fill
                  sizes="(min-width: 48em) 50vw, 100vw"
                  style={{ objectFit: 'cover' }}
                />
              </Box>
            )}
            <Box flex="1" fontSize={{ base: 'md', md: 'lg' }} lineHeight="tall">
              {capability.content}
            </Box>
          </Flex>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
