import { Box, Card, Flex, Grid, Skeleton, SkeletonText, Stack } from '@chakra-ui/react';

import { CardCarouselSkeleton } from '@/components/ui/card-carousel';
import { LoadingSpinner, CarouselPlaceholder } from '@/components/ui/loading-spinner';
import { Section, pageBackground } from '@/components/ui/section';

// Placeholders for the home page sections, in the same layout as the sections while their Site texts load

const headingHeight = { base: '9', lg: '10', xl: '12' };

function HeadingRow() {
  return (
    <Flex direction={{ base: 'column', md: 'row' }} align={{ md: 'flex-end' }} gap={{ base: 6, md: 12 }}>
      <Skeleton h={headingHeight} w={{ base: '4/5', md: '96' }} />
      <Skeleton h="6" w="48" ml={{ md: 'auto' }} />
    </Flex>
  );
}

export function StatsSkeleton() {
  return (
    <Section id="stats" contentProps={{ direction: 'column', py: { base: 10, sm: 16 } }}>
      <Grid
        templateColumns={{ base: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }}
        gap={{ base: 4, md: 6 }}
      >
        {[0, 1, 2, 3].map((i) => (
          <Card.Root key={i} variant="elevated" h="full">
            <Card.Body p={{ base: 5, md: 7 }} gap="0" flex="1">
              <Skeleton h={{ base: '10', md: '12', xl: '14' }} w="32" />
              <Skeleton mt="6" h="6" w="3/4" />
            </Card.Body>
          </Card.Root>
        ))}
      </Grid>
    </Section>
  );
}

export function LocationsSkeleton() {
  return (
    <Section id="locations" contentProps={{ direction: 'column', gap: { base: 7, md: 10 }, py: { base: 14, sm: 20 } }}>
      <Skeleton h={headingHeight} w={{ base: '4/5', md: '96' }} />
      <Skeleton aspectRatio="2/1" rounded="xl" />
    </Section>
  );
}

export function AboutUsSkeleton() {
  return (
    <Section id="about-us" contentProps={{ direction: 'column', align: 'center', py: { base: 4, sm: 20 } }}>
      <Card.Root w="full" overflow="hidden" variant="subtle" minH={{ base: 'calc(100vh - 7rem)', sm: 'auto' }}>
        <Skeleton flex={{ base: '1 1 0', sm: 'none' }} aspectRatio={{ sm: '2/1' }} rounded="none" />
        <Card.Body gap="5" flex={{ base: '1 1 0', sm: '1' }} p={{ base: 6, md: 10 }}>
          <Skeleton h={headingHeight} w={{ base: '4/5', md: '96' }} />
          <SkeletonText noOfLines={4} gap="3" />
          <Skeleton mt="2" h="11" w="48" rounded="full" />
        </Card.Body>
      </Card.Root>
    </Section>
  );
}

export function CapabilitiesSkeleton() {
  return (
    <Section id="capabilities" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <HeadingRow />
      <Box mt="8">
        <CardCarouselSkeleton />
      </Box>
    </Section>
  );
}

export function ProjectsSkeleton() {
  return (
    <Section id="projects" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <HeadingRow />
      <Box mt="8">
        <LoadingSpinner>
          <Box display={{ md: 'none' }}>
            <CarouselPlaceholder aspectRatio="wide" />
          </Box>
          <Box display={{ base: 'none', md: 'block' }}>
            <Grid gap="6" templateColumns="3fr 2fr">
              <Box aspectRatio="wide" />
              <Box />
            </Grid>
          </Box>
        </LoadingSpinner>
      </Box>
    </Section>
  );
}

export function NewsSkeleton() {
  return (
    <Section id="news" contentProps={{ direction: 'column', py: { base: 14, sm: 20 } }}>
      <Box mb="8">
        <HeadingRow />
      </Box>
      <LoadingSpinner>
        <CarouselPlaceholder aspectRatio="wide" bodyH="9.5rem" />
      </LoadingSpinner>
    </Section>
  );
}

export function FleetSkeleton() {
  return (
    <>
      <Section id="fleet" contentProps={{ direction: 'column', pt: { base: 14, sm: 20 } }}>
        <HeadingRow />
      </Section>
      <Box bg={pageBackground} pb={{ base: 14, sm: 20 }} pt="8">
        <LoadingSpinner>
          {/* Two rows of 4:3 images, like EquipmentMarquee */}
          <Box h={{ base: '21.75rem', md: '28rem' }} />
        </LoadingSpinner>
      </Box>
    </>
  );
}

export function CareersSkeleton() {
  return (
    <Section id="careers" contentProps={{ direction: 'column', py: { base: 4, sm: 20 } }}>
      <Skeleton rounded="2xl" minH={{ base: 'calc(100vh - 7rem)', sm: '80vh', md: '80' }} />
    </Section>
  );
}

export function ContactUsSkeleton() {
  return (
    <Section
      id="contact-us"
      contentProps={{
        direction: { base: 'column', md: 'row' },
        align: { md: 'flex-end' },
        gap: { base: 6, md: 12 },
        py: { base: 14, sm: 20 },
      }}
    >
      <Stack gap="4" minW="0" w="full" maxW="48ch">
        <Skeleton h={headingHeight} w={{ base: '4/5', md: '96' }} />
        <SkeletonText noOfLines={2} gap="3" />
      </Stack>
      <Skeleton h="11" w="48" ml={{ md: 'auto' }} />
    </Section>
  );
}
