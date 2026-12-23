'use client';

import {
  Badge,
  Box,
  Button,
  Card,
  EmptyState,
  Field,
  Flex,
  Grid,
  Link as ChakraLink,
  NativeSelect,
  Skeleton,
  SkeletonText,
  Text,
} from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { LuArrowUpRight, LuBinoculars } from 'react-icons/lu';
import { fill } from '@/lib/template';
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

type Props = {
  items: NewsGridItem[];
  categories: { value: string; label: string }[];
  labels: { filter: string; all: string; showing: string; cardLink: string; showMore: string; empty: string };
};

const ALL = '';
// Newest first, so this is the latest posts
const INITIAL_COUNT = 3;
const columns = { base: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' };
const gap = { base: '4.5', md: '6' };

// Same layout as NewsGrid, shown while the articles load
export function NewsGridSkeleton() {
  return (
    <>
      <Box w={{ base: 'full', md: 'xs' }} mb="6">
        <Skeleton h="4" w="24" mb="1.5" />
        <Skeleton h="10" />
      </Box>
      <Skeleton h="4" w="40" mb="5" />
      <Grid templateColumns={columns} gap={gap}>
        {Array.from({ length: INITIAL_COUNT }, (_, index) => (
          <Box key={index}>
            <Skeleton aspectRatio="wide" />
            <Box pt="4.5" pb="2.5" px="0.5">
              <Flex justify="space-between" align="center" mb="2.5">
                <Skeleton h="3" w="28" />
                <Skeleton h="5" w="20" />
              </Flex>
              <SkeletonText noOfLines={2} h="7" gap="2" mb="4" />
              <Skeleton h="4" w="24" />
            </Box>
          </Box>
        ))}
      </Grid>
    </>
  );
}

function NoNews({ text }: { text: string }) {
  return (
    <EmptyState.Root size="lg">
      <EmptyState.Content>
        <EmptyState.Indicator>
          <LuBinoculars />
        </EmptyState.Indicator>
        <EmptyState.Title textAlign="center">{text}</EmptyState.Title>
      </EmptyState.Content>
    </EmptyState.Root>
  );
}

export function NewsGrid({ items, categories, labels }: Props) {
  const [category, setCategory] = useState(ALL);
  const [showAll, setShowAll] = useState(false);
  const matching = category === ALL ? items : items.filter((item) => item.category === category);
  const visible = showAll ? matching : matching.slice(0, INITIAL_COUNT);

  // No articles for this country at all, so the filter and count would be pointless
  if (items.length === 0) return <NoNews text={labels.empty} />;

  return (
    <>
      <Field.Root w={{ base: 'full', md: 'xs' }} mb="6">
        <Field.Label fontWeight="bold">{labels.filter}</Field.Label>
        <NativeSelect.Root variant="outline">
          <NativeSelect.Field bg="bg" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value={ALL}>{labels.all}</option>
            {categories.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Field.Root>
      <Text fontSize="sm" mb="5">
        {fill(labels.showing, { n: String(visible.length), total: String(items.length) })}
      </Text>
      {matching.length === 0 && <NoNews text={labels.empty} />}
      <Grid templateColumns={columns} gap={gap}>
        {visible.map((item) => (
          <Card.Root key={item.id} variant="subtle" className="group" position="relative" overflow="hidden">
            <Box position="relative" aspectRatio="wide" bg="bg.muted">
              {item.image && (
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 48em) 33vw, (min-width: 30em) 50vw, 100vw"
                  style={{ objectFit: 'cover' }}
                />
              )}
            </Box>
            <Card.Body pt="4.5" pb="2.5" px="0.5" gap="0">
              <Flex justify="space-between" align="center" mb="2.5">
                <Text fontSize="xs" fontWeight="bold" textTransform="uppercase">
                  {item.date}
                </Text>
                {item.categoryLabel && (
                  <Badge
                    colorPalette={item.category ? categoryPalettes[item.category] : undefined}
                    textTransform="uppercase"
                  >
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
                  {labels.cardLink}
                  <LuArrowUpRight />
                </Link>
              </ChakraLink>
            </Card.Body>
          </Card.Root>
        ))}
      </Grid>
      {visible.length < matching.length && (
        <Button
          variant="outline"
          colorPalette="secondary"
          size="lg"
          alignSelf="flex-start"
          mt="10"
          onClick={() => setShowAll(true)}
        >
          {labels.showMore}
        </Button>
      )}
    </>
  );
}
