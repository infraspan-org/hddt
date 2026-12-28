'use client';

import { Avatar, Box, Card, Collapsible, Flex, Link, Stack, Text } from '@chakra-ui/react';
import { LuChevronDown, LuClock, LuMail, LuMapPin, LuPhone, LuUser } from 'react-icons/lu';
import { CardCarousel, CardCarouselSkeleton } from '@/components/ui/card-carousel';
import { carouselItemProps } from '@/components/ui/card-carousel-item';

export type RegionalContactCard = {
  id: string;
  name: string;
  address: string | null;
  mapsUrl: string | null;
  email: string | null;
  people: {
    id: string;
    name: string;
    photo: string | null;
    position: string;
    nationality: string;
    phone: string;
    telUrl: string;
  }[];
  hours: { day: string; value: string }[];
};

export type RegionalContactLabels = {
  previous: string;
  next: string;
  hours: string;
};

export function RegionalContactsSkeleton() {
  return <CardCarouselSkeleton height="96" />;
}

function ContactRow({
  icon,
  iconSize = 'lg',
  verticalAlignment = 'flex-start',
  children,
}: {
  icon: React.ReactNode;
  iconSize?: 'sm' | 'lg';
  verticalAlignment?: 'center' | 'flex-start';
  children: React.ReactNode;
}) {
  return (
    <Flex gap="3" align={verticalAlignment}>
      <Box as="span" mt="0.5" fontSize={iconSize} color="secondary.fg" flexShrink={0}>
        {icon}
      </Box>
      <Box minW="0" flex="1">
        {children}
      </Box>
    </Flex>
  );
}

const linkProps = { wordBreak: 'break-word', textDecoration: 'underline', textUnderlineOffset: '3px' } as const;

export function RegionalContacts({
  contacts,
  labels,
}: {
  contacts: RegionalContactCard[];
  labels: RegionalContactLabels;
}) {
  return (
    <CardCarousel labels={labels} hideArrowsFrom={contacts.length <= 3 ? 'lg' : undefined}>
      {contacts.map((contact) => (
        <Card.Root key={contact.id} variant="outline" {...carouselItemProps}>
          <Card.Body gap="5">
            <Card.Title asChild fontSize={{ base: 'xl', xl: '2xl' }} fontWeight="bold">
              <h3>{contact.name}</h3>
            </Card.Title>

            {contact.address && contact.mapsUrl && (
              <ContactRow icon={<LuMapPin />}>
                <Link
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whiteSpace="pre-line"
                  {...linkProps}
                >
                  {contact.address}
                </Link>
              </ContactRow>
            )}

            {contact.email && (
              <ContactRow icon={<LuMail />}>
                <Link href={`mailto:${contact.email}`} {...linkProps}>
                  {contact.email}
                </Link>
              </ContactRow>
            )}

            {contact.people.map((person) => (
              <Card.Root key={person.id} variant="subtle">
                <Card.Body gap="3" p="4">
                  <Flex gap="3" align="center">
                    <Avatar.Root size="lg" flexShrink={0}>
                      <Avatar.Fallback>
                        <LuUser size="1.25rem" />
                      </Avatar.Fallback>
                      {person.photo && <Avatar.Image src={person.photo} alt={person.name} />}
                    </Avatar.Root>
                    <Stack gap="0">
                      <Text fontWeight="bold" minW="0">
                        {person.name} {person.nationality}
                      </Text>
                      {person.position && <Text fontSize="sm">{person.position}</Text>}
                    </Stack>
                  </Flex>
                  {person.phone && (
                    <ContactRow icon={<LuPhone />} iconSize="sm" verticalAlignment="center">
                      <Link href={person.telUrl} fontSize="sm" {...linkProps}>
                        {person.phone}
                      </Link>
                    </ContactRow>
                  )}
                </Card.Body>
              </Card.Root>
            ))}

            {contact.hours.length > 0 && (
              <Collapsible.Root borderTopWidth="1px" pt="4" mt="auto">
                <Collapsible.Trigger
                  w="full"
                  display="flex"
                  alignItems="center"
                  gap="3"
                  cursor="pointer"
                  textAlign="start"
                >
                  <Box as="span" fontSize="lg" color="secondary.fg">
                    <LuClock />
                  </Box>
                  <Box as="span" flex="1">
                    {labels.hours}
                  </Box>
                  <Collapsible.Indicator transition="transform 0.2s" _open={{ transform: 'rotate(180deg)' }}>
                    <LuChevronDown />
                  </Collapsible.Indicator>
                </Collapsible.Trigger>
                <Collapsible.Content>
                  <Stack as="dl" gap="1.5" pt="3" ps="8" fontSize="sm">
                    {contact.hours.map((row) => (
                      <Flex key={row.day} justify="space-between" gap="4">
                        <Box as="dt" fontWeight="medium">
                          {row.day}
                        </Box>
                        <Box as="dd" textAlign="end">
                          {row.value}
                        </Box>
                      </Flex>
                    ))}
                  </Stack>
                </Collapsible.Content>
              </Collapsible.Root>
            )}
          </Card.Body>
        </Card.Root>
      ))}
    </CardCarousel>
  );
}
