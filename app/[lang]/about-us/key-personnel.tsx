import { Box, Card, Text } from '@chakra-ui/react';
import Image from 'next/image';

import { CardCarousel } from '@/components/card-carousel';
import { carouselItemProps } from '@/components/card-carousel-item';

export type PersonnelCard = { id: string; name: string; role: string; bio: string; photo: string | null };

export function KeyPersonnelCarousel({
  people,
  labels,
}: {
  people: PersonnelCard[];
  labels: { previous: string; next: string };
}) {
  return (
    <CardCarousel labels={labels} arrowsMobileOnly>
      {people.map((person, index) => (
        <Card.Root key={person.id} variant="subtle" overflow="hidden" {...carouselItemProps}>
          <Box position="relative" aspectRatio="wide" bg="bg.emphasized">
            {person.photo && (
              <Image
                src={person.photo}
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
              <h3>{person.name}</h3>
            </Card.Title>
            <Text fontSize="sm" fontWeight="bold" color="secondary.fg">
              {person.role}
            </Text>
            {person.bio && (
              <Text fontSize="md" whiteSpace="pre-line">
                {person.bio}
              </Text>
            )}
          </Card.Body>
        </Card.Root>
      ))}
    </CardCarousel>
  );
}
