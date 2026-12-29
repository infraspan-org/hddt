import { Box, Flex, Marquee } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';

import type { Equipment } from '@/sanity/lib/queries';

// Pixels per second
const SPEED = 20;

function Row({ images, reverse }: { images: { id: string; url: string }[]; reverse?: boolean }) {
  return (
    <Marquee.Root
      autoFill
      reverse={reverse}
      speed={SPEED}
      spacing="0"
      // The fades blend into the section background
      css={{ '--marquee-edge-color': 'colors.white', _dark: { '--marquee-edge-color': 'colors.gray.900' } }}
    >
      <Marquee.Edge side="start" />
      <Marquee.Viewport>
        <Marquee.Content>
          {images.map((image) => (
            <Marquee.Item key={image.id} px={{ base: 1.5, md: 2 }}>
              <Box
                position="relative"
                w={{ base: '56', md: '72' }}
                aspectRatio="4/3"
                rounded="xl"
                overflow="hidden"
                bg="bg.emphasized"
              >
                <Image src={image.url} alt="" fill sizes="288px" style={{ objectFit: 'cover' }} />
              </Box>
            </Marquee.Item>
          ))}
        </Marquee.Content>
      </Marquee.Viewport>
      <Marquee.Edge side="end" />
    </Marquee.Root>
  );
}

// Full width, images only. The first row drifts left and the second drifts right.
export function EquipmentMarquee({ equipment }: { equipment: Equipment[] }) {
  const images = equipment.filter((item) => item.image).map((item) => ({ id: item._id, url: item.image! }));
  if (images.length === 0) return null;
  return (
    <Flex direction="column" gap={{ base: 3, md: 4 }} mt="8" aria-hidden>
      <Row images={images} />
      {/* Reverse order, so the two rows never show the same image side by side */}
      <Row images={[...images].reverse()} reverse />
    </Flex>
  );
}
