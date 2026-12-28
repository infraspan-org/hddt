'use client';

import {
  Box,
  Button,
  EmptyState,
  Field,
  Flex,
  Grid,
  NativeSelect,
  Skeleton,
  SkeletonText,
  Spinner,
  Text,
  VisuallyHidden,
} from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import { LuArrowUp, LuBinoculars } from 'react-icons/lu';
import { NewsCard, type NewsGridItem } from './news-card';

export type { NewsGridItem };

type Props = {
  items: NewsGridItem[];
  categories: { value: string; label: string }[];
  labels: {
    filter: string;
    all: string;
    cardLink: string;
    loading: string;
    end: string;
    backToTop: string;
    empty: string;
  };
};

const ALL = '';
const INITIAL_COUNT = 3;
const LOAD_DELAY_MS = 500;
const columns = { base: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' };
const gap = { base: '4.5', md: '6' };

// Whole rows per batch: 2 on mobile (1 column), 4 on tablet (2 columns), 6 on desktop (3 columns)
export function useBatchSize() {
  const [batch, setBatch] = useState(2);
  useEffect(() => {
    const tablet = window.matchMedia('(min-width: 30em)');
    const desktop = window.matchMedia('(min-width: 48em)');
    const update = () => setBatch(desktop.matches ? 6 : tablet.matches ? 4 : 2);
    update();
    tablet.addEventListener('change', update);
    desktop.addEventListener('change', update);
    return () => {
      tablet.removeEventListener('change', update);
      desktop.removeEventListener('change', update);
    };
  }, []);
  return batch;
}

// Same layout as NewsGrid, shown while the articles load
export function NewsGridSkeleton() {
  return (
    <>
      <Box w={{ base: 'full', md: 'xs' }} mb="6">
        <Skeleton h="4" w="24" mb="1.5" />
        <Skeleton h="10" />
      </Box>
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
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const batch = useBatchSize();
  const sentinel = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const matching = category === ALL ? items : items.filter((item) => item.category === category);
  const visible = matching.slice(0, pages * batch);
  const hasMore = visible.length < matching.length;

  // Reveals the next batch after a short spinner once the end of the list scrolls near the viewport.
  // The timer lives in a ref because setting `loading` re-runs this effect, which must not cancel it.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setLoading(true);
        timer.current = setTimeout(() => {
          setPages((value) => value + 1);
          setLoading(false);
        }, LOAD_DELAY_MS);
      },
      { rootMargin: '0px 0px 200px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, pages]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // No articles for this country at all, so the filter would be pointless
  if (items.length === 0) return <NoNews text={labels.empty} />;

  return (
    <>
      <Field.Root w={{ base: 'full', md: 'xs' }} mb="6">
        <Field.Label fontWeight="bold">{labels.filter}</Field.Label>
        <NativeSelect.Root variant="outline">
          <NativeSelect.Field
            bg="bg"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              clearTimeout(timer.current);
              setLoading(false);
              setPages(1);
            }}
          >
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
      {matching.length === 0 && <NoNews text={labels.empty} />}
      <Grid templateColumns={columns} gap={gap}>
        {visible.map((item) => (
          <NewsCard
            key={item.id}
            item={item}
            cardLink={labels.cardLink}
            imageSizes="(min-width: 48em) 33vw, (min-width: 30em) 50vw, 100vw"
          />
        ))}
      </Grid>
      {hasMore && (
        <Flex ref={sentinel} justify="center" mt="10" minH="10">
          {loading && (
            <>
              <Spinner size="lg" color="secondary.fg" />
              <VisuallyHidden role="status">{labels.loading}</VisuallyHidden>
            </>
          )}
        </Flex>
      )}
      {!hasMore && matching.length > 0 && (
        <Flex direction="column" align="center" gap="4" mt="12">
          <Text fontWeight="bold">{labels.end}</Text>
          <Button
            variant="subtle"
            colorPalette="secondary"
            rounded="full"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            {labels.backToTop}
            <LuArrowUp />
          </Button>
        </Flex>
      )}
    </>
  );
}
