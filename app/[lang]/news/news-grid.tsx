'use client';

import { Badge, Box, Button, Card, Field, Flex, Grid, Link as ChakraLink, NativeSelect, Text } from '@chakra-ui/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { LuArrowUpRight } from 'react-icons/lu';
import { fill } from '@/lib/template';

export type NewsGridItem = {
  id: string;
  href: string;
  title: string;
  date: string;
  category: string | null;
  categoryLabel: string;
  image: string | null;
};

type Props = {
  items: NewsGridItem[];
  categories: { value: string; label: string }[];
  labels: { filter: string; all: string; showing: string; cardLink: string; showMore: string };
};

const ALL = '';
// Newest first, so this is the latest posts
const INITIAL_COUNT = 3;

const categoryPalettes: Record<string, string> = { hdd_crossings: 'orange', hddt_social: 'blue' };

export function NewsGrid({ items, categories, labels }: Props) {
  const [category, setCategory] = useState(ALL);
  const [showAll, setShowAll] = useState(false);
  const matching = category === ALL ? items : items.filter((item) => item.category === category);
  const visible = showAll ? matching : matching.slice(0, INITIAL_COUNT);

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
      <Grid
        templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }}
        gap={{ base: '4.5', md: '6' }}
      >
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
              <Card.Title asChild fontSize="2xl" fontWeight="bold">
                <h3>{item.title}</h3>
              </Card.Title>
              <ChakraLink
                asChild
                mt="4"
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
