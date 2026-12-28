import { Box, Flex } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';

import type { Equipment } from '@/sanity/lib/queries';

// Each half of a row has at least this many images, so it is wider than any screen
const MIN_PER_HALF = 8;

function Row({ images, direction }: { images: { id: string; url: string }[]; direction: 'left' | 'right' }) {
  const half = Array.from({ length: Math.max(1, Math.ceil(MIN_PER_HALF / images.length)) }, () => images).flat();
  return (
    <Box overflow="hidden">
      <div className="marquee-track" data-direction={direction}>
        {[0, 1].map((copy) => (
          <Flex key={copy} aria-hidden={copy === 1 || undefined} flexShrink={0}>
            {half.map((image, index) => (
              <Box
                key={`${image.id}-${index}`}
                position="relative"
                flexShrink={0}
                w={{ base: '56', md: '72' }}
                aspectRatio="4/3"
                mr={{ base: 3, md: 4 }}
                rounded="xl"
                overflow="hidden"
                bg="bg.emphasized"
              >
                <Image src={image.url} alt="" fill sizes="288px" style={{ objectFit: 'cover' }} />
              </Box>
            ))}
          </Flex>
        ))}
      </div>
    </Box>
  );
}

// Full width, images only. The first row drifts left and the second drifts right.
export function EquipmentMarquee({ equipment }: { equipment: Equipment[] }) {
  const images = equipment.filter((item) => item.image).map((item) => ({ id: item._id, url: item.image! }));
  if (images.length === 0) return null;
  // With a single image both rows show it
  const rows =
    images.length > 1 ? [images.filter((_, i) => i % 2 === 0), images.filter((_, i) => i % 2 === 1)] : [images, images];
  return (
    <Flex direction="column" gap={{ base: 3, md: 4 }} mt="8" aria-hidden>
      <Row images={rows[0]} direction="left" />
      <Row images={rows[1]} direction="right" />
    </Flex>
  );
}
