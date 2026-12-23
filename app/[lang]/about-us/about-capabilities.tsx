import { Box, Card } from '@chakra-ui/react';
import Image from 'next/image';
import { CardCarousel } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';

export type AboutCapability = { title: string; image?: string | null; content: React.ReactNode };

export function AboutCapabilities({
  capabilities,
  labels,
}: {
  capabilities: AboutCapability[];
  labels: { previous: string; next: string };
}) {
  return (
    <CardCarousel labels={labels} arrowsMobileOnly>
      {capabilities.map((capability, index) => (
        <Card.Root key={index} variant="subtle" overflow="hidden" {...carouselItemProps}>
          <Box position="relative" aspectRatio="wide" bg="bg.emphasized">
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
            <Box fontSize="xs" fontWeight="bold">
              {index + 1}
            </Box>
            <Card.Title asChild fontSize={{ base: 'xl', xl: '2xl' }} fontWeight="bold">
              <h3>{capability.title}</h3>
            </Card.Title>
            <Box fontSize="md">{capability.content}</Box>
          </Card.Body>
        </Card.Root>
      ))}
    </CardCarousel>
  );
}
