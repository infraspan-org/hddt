import { Avatar, Box, Card, Text } from '@chakra-ui/react';

import { CardCarousel } from '@/components/ui/card-carousel';
import { carouselItemProps } from '@/components/ui/card-carousel-item';

export type PersonnelCard = { id: string; name: string; role: string; bio: React.ReactNode; photo: string | null };

export function KeyPersonnelCarousel({
  people,
  labels,
}: {
  people: PersonnelCard[];
  labels: { previous: string; next: string };
}) {
  return (
    <CardCarousel labels={labels} hideArrowsFrom={people.length <= 3 ? 'lg' : undefined}>
      {people.map((person) => (
        <Card.Root key={person.id} variant="subtle" overflow="hidden" {...carouselItemProps}>
          <Card.Body gap="3" alignItems="center" textAlign="center">
            <Avatar.Root boxSize={{ base: '40', md: '48' }} fontSize="5xl" mb="2">
              <Avatar.Fallback name={person.name} />
              {person.photo && <Avatar.Image src={person.photo} alt={person.name} />}
            </Avatar.Root>
            <Card.Title asChild fontSize={{ base: 'xl', xl: '2xl' }} fontWeight="bold">
              <h3>{person.name}</h3>
            </Card.Title>
            <Text fontSize="sm" fontWeight="bold" color="secondary.fg">
              {person.role}
            </Text>
            {person.bio && <Box textAlign="start">{person.bio}</Box>}
          </Card.Body>
        </Card.Root>
      ))}
    </CardCarousel>
  );
}
