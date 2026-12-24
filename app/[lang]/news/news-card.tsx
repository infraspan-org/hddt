import { Badge, Box, Card, Flex, Link as ChakraLink, Text, type CardRootProps } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { LuLink } from 'react-icons/lu';
import { categoryPalettes, type NewsCategory } from './news-meta';

export type NewsGridItem = {
  id: string;
  href: string;
  title: string;
  date: string;
  category: NewsCategory | null;
  categoryLabel: string;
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
        <Flex
          direction={stackMeta ? 'column' : 'row'}
          justify={stackMeta ? 'flex-start' : 'space-between'}
          align={stackMeta ? 'flex-start' : 'center'}
          gap={stackMeta ? '2' : undefined}
          mb="2.5"
        >
          <Text fontSize="xs" fontWeight="bold" textTransform="uppercase">
            {item.date}
          </Text>
          {item.categoryLabel && (
            <Badge colorPalette={item.category ? categoryPalettes[item.category] : undefined}>
              {item.categoryLabel}
            </Badge>
          )}
        </Flex>
        <Card.Title asChild fontSize="2xl" fontWeight="bold" mb="4">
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
