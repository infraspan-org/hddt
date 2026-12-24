import { Box, Card } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/cms-image';
import type { ComponentProps } from 'react';

export type CapabilityCardData = { key: string; title: string; image?: string | null; content: React.ReactNode };

export function CapabilityCard({
  capability,
  ...props
}: { capability: CapabilityCardData } & ComponentProps<typeof Card.Root>) {
  return (
    <Card.Root h="100%" bg="bg" overflow="hidden" {...props}>
      <Box position="relative" aspectRatio="4/3" bg="bg.emphasized">
        {capability.image && (
          <Image
            src={capability.image}
            alt=""
            fill
            sizes="(min-width: 62em) 33vw, (min-width: 48em) 50vw, 75vw"
            style={{ objectFit: 'cover' }}
          />
        )}
      </Box>
      <Card.Body gap="3">
        <Card.Title asChild fontSize={{ base: 'xl', '2xl': '2xl' }} fontWeight="medium">
          <h3>{capability.title}</h3>
        </Card.Title>
        <Box color="fg.muted">{capability.content}</Box>
      </Card.Body>
    </Card.Root>
  );
}
