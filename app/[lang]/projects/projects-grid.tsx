'use client';

import {
  Box,
  Button,
  Combobox,
  EmptyState,
  Field,
  Flex,
  Grid,
  Input,
  NativeSelect,
  Portal,
  Skeleton,
  Spinner,
  Text,
  useFilter,
  useListCollection,
} from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import { LuArrowUp, LuBinoculars, LuRotateCcw } from 'react-icons/lu';
import { useBatchSize } from '../news/news-grid';

export type ProjectGridItem = {
  id: string;
  // The server-rendered ProjectCard
  card: React.ReactNode;
  country: string | null;
  length: number | null;
  ground: string[];
  // Lower case title, summary and reference ID, for the search box
  search: string;
};

type Props = {
  items: ProjectGridItem[];
  countries: { value: string; label: string }[];
  grounds: string[];
  labels: {
    search: string;
    searchPlaceholder: string;
    country: string;
    allCountries: string;
    minLength: string;
    ground: string;
    groundPlaceholder: string;
    reset: string;
    end: string;
    backToTop: string;
    empty: string;
    noMatch: string;
  };
};

const INITIAL_COUNT = 3;
const LOAD_DELAY_MS = 500;
const columns = { base: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' };
const gap = { base: '4.5', md: '6' };

// Same layout as ProjectsGrid, shown while the projects load
export function ProjectsGridSkeleton() {
  return (
    <>
      <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap="4" mb="8">
        <Skeleton h="10" gridColumn="1 / -1" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} h="10" />
        ))}
      </Grid>
      <Grid templateColumns={columns} gap={gap}>
        {Array.from({ length: INITIAL_COUNT }, (_, i) => (
          <Skeleton key={i} h="72" rounded="md" />
        ))}
      </Grid>
    </>
  );
}

function NoProjects({ text }: { text: string }) {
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

function GroundCombobox({
  grounds,
  value,
  onChange,
  label,
  placeholder,
}: {
  grounds: string[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
}) {
  const { contains } = useFilter({ sensitivity: 'base' });
  const { collection, filter } = useListCollection({
    initialItems: grounds.map((ground) => ({ label: ground, value: ground })),
    filter: contains,
  });
  return (
    <Combobox.Root
      collection={collection}
      value={value ? [value] : []}
      onValueChange={(event) => onChange(event.value[0] ?? '')}
      onInputValueChange={(event) => filter(event.inputValue)}
      openOnClick
    >
      <Combobox.Label fontWeight="bold">{label}</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input bg="bg" placeholder={placeholder} />
        <Combobox.IndicatorGroup>
          <Combobox.ClearTrigger />
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner>
          <Combobox.Content>
            {collection.items.map((item) => (
              <Combobox.Item item={item} key={item.value}>
                {item.label}
                <Combobox.ItemIndicator />
              </Combobox.Item>
            ))}
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  );
}

export function ProjectsGrid({ items, countries, grounds, labels }: Props) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('');
  const [minLength, setMinLength] = useState('');
  const [ground, setGround] = useState('');
  // Changing it remounts the ground combobox, which clears its text
  const [resets, setResets] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const batch = useBatchSize();
  const sentinel = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const needle = query.trim().toLowerCase();
  const min = Number(minLength) || 0;
  const matching = items.filter(
    (item) =>
      (!needle || item.search.includes(needle)) &&
      (!country || item.country === country) &&
      (!min || (item.length ?? 0) >= min) &&
      (!ground || item.ground.includes(ground))
  );
  const visible = matching.slice(0, pages * batch);
  const hasMore = visible.length < matching.length;
  const filtered = !!(needle || country || minLength || ground);

  // Back to the first batch whenever a filter changes
  const restart = () => {
    clearTimeout(timer.current);
    setLoading(false);
    setPages(1);
  };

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

  if (items.length === 0) return <NoProjects text={labels.empty} />;

  return (
    <>
      <Grid
        templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }}
        gap="4"
        mb="8"
        alignItems="end"
      >
        <Field.Root gridColumn="1 / -1">
          <Field.Label fontWeight="bold">{labels.search}</Field.Label>
          <Input
            type="search"
            bg="bg"
            value={query}
            placeholder={labels.searchPlaceholder}
            onChange={(event) => {
              setQuery(event.target.value);
              restart();
            }}
          />
        </Field.Root>
        <Field.Root>
          <Field.Label fontWeight="bold">{labels.country}</Field.Label>
          <NativeSelect.Root variant="outline">
            <NativeSelect.Field
              bg="bg"
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                restart();
              }}
            >
              <option value="">{labels.allCountries}</option>
              {countries.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>
        <Field.Root>
          <Field.Label fontWeight="bold">{labels.minLength}</Field.Label>
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            bg="bg"
            value={minLength}
            onChange={(event) => {
              setMinLength(event.target.value);
              restart();
            }}
          />
        </Field.Root>
        <GroundCombobox
          key={resets}
          grounds={grounds}
          value={ground}
          label={labels.ground}
          placeholder={labels.groundPlaceholder}
          onChange={(value) => {
            setGround(value);
            restart();
          }}
        />
        <Button
          variant="outline"
          disabled={!filtered}
          onClick={() => {
            setQuery('');
            setCountry('');
            setMinLength('');
            setGround('');
            setResets((value) => value + 1);
            restart();
          }}
        >
          <LuRotateCcw />
          {labels.reset}
        </Button>
      </Grid>
      {matching.length === 0 && <NoProjects text={labels.noMatch} />}
      <Grid templateColumns={columns} gap={gap}>
        {visible.map((item) => (
          <Box key={item.id}>{item.card}</Box>
        ))}
      </Grid>
      {hasMore && (
        <Flex ref={sentinel} justify="center" mt="10" minH="10">
          {loading && <Spinner size="lg" color="secondary.fg" />}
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
