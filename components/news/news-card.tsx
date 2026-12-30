import { Box, Card, Flex, Link as ChakraLink, Tag, Text, type CardRootProps } from '@chakra-ui/react';
import { CmsImage as Image } from '@/components/ui/cms-image';
import Link from 'next/link';
import { LuLink } from 'react-icons/lu';

export type NewsGridItem = {
  id: string;
  href: string;
  title: string;
  date: string;
  category: string | null;
  categoryLabel: string;
  categoryColor: string;
  image: string | null;
};

export function NewsCard({
  item,
  cardLink,
  imageSizes,
  stackMeta = false,
  ...props
}: { item: NewsGridItem; cardLink: string; imageSizes: string; stackMeta?: boolean } & CardRootProps) {
  return (
    <Card.Root className="group" position="relative" overflow="hidden" variant="subtle" {...props}>
      <Box position="relative" aspectRatio="wide" bg="bg.muted">
        {item.image && <Image src={item.image} alt="" fill sizes={imageSizes} style={{ objectFit: 'cover' }} />}
      </Box>
      <Card.Body pt="4.5" gap="0">
        {/* stackMeta puts the date above the tag on phones only */}
        <Flex
          direction={stackMeta ? { base: 'column', md: 'row' } : 'row'}
          justify={stackMeta ? { base: 'flex-start', md: 'space-between' } : 'space-between'}
          align={stackMeta ? { base: 'flex-start', md: 'center' } : 'center'}
          gap={stackMeta ? { base: '2', md: '0' } : undefined}
          mb="2.5"
        >
          <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" color="fg.muted">
            {item.date}
          </Text>
          {item.categoryLabel && (
            <Tag.Root size="sm" colorPalette={item.categoryColor} variant="solid" fontWeight="bold">
              <Tag.Label>{item.categoryLabel}</Tag.Label>
            </Tag.Root>
          )}
        </Flex>
        <Card.Title asChild fontSize="2xl" mb="4" color="fg">
          <h3>{item.title}</h3>
        </Card.Title>
        {/* Auto margin pushes the link to the card's bottom, so links line up across a row */}
        <ChakraLink
          asChild
          mt="auto"
          fontSize="sm"
          fontWeight="bold"
          color="secondary.fg"
          alignSelf="flex-start"
          _groupHover={{ textDecoration: 'underline' }}
          _hover={{ textDecoration: 'underline' }}
          _after={{ content: '""', position: 'absolute', inset: 0 }}
        >
          <Link href={item.href}>
            <LuLink />
            {cardLink}
          </Link>
        </ChakraLink>
      </Card.Body>
    </Card.Root>
  );
}
