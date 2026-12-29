'use client';

import {
  Badge,
  Box,
  Button,
  chakra,
  Combobox,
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
  VisuallyHidden,
} from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LuArrowUp, LuRotateCcw, LuX } from 'react-icons/lu';
import { ListEmptyState } from '@/components/ui/list-empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { fill } from '@/lib/template';
import { useBatchSize } from '@/hooks/use-batch-size';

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
    minLengthPlaceholder: string;
    ground: string;
    groundPlaceholder: string;
    // Contains {count}
    groundSelected: string;
    groundOpen: string;
    groundClear: string;
    // Contains {item}
    groundRemove: string;
    groundNoResults: string;
    // Contains {count}
    groundResults: string;
    reset: string;
    loading: string;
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
    <LoadingSpinner>
      <Box mb="6" h="10" />
      <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }} gap="4" mb="8">
        <Box h="10" gridColumn="1 / -1" />
        {[0, 1, 2].map((i) => (
          <Box key={i} h="10" />
        ))}
      </Grid>
      <Grid templateColumns={columns} gap={gap}>
        {Array.from({ length: INITIAL_COUNT }, (_, i) => (
          <Box key={i} h="72" />
        ))}
      </Grid>
    </LoadingSpinner>
  );
}

function NoProjects({ text }: { text: string }) {
  return <ListEmptyState title={text} />;
}

function GroundCombobox({
  grounds,
  value,
  onChange,
  labels,
}: {
  grounds: string[];
  value: string[];
  onChange: (value: string[]) => void;
  labels: Props['labels'];
}) {
  const { contains } = useFilter({ sensitivity: 'base' });
  const { collection, filter } = useListCollection({
    initialItems: grounds.map((ground) => ({ label: ground, value: ground })),
    filter: contains,
  });
  return (
    <Combobox.Root
      multiple
      closeOnSelect={false}
      collection={collection}
      value={value}
      onValueChange={(event) => onChange(event.value)}
      onInputValueChange={(event) => filter(event.inputValue)}
      openOnClick
      translations={{
        triggerLabel: labels.groundOpen,
        clearTriggerLabel: labels.groundClear,
        noResults: labels.groundNoResults,
        resultsCount: (count) => fill(labels.groundResults, { count: String(count) }),
      }}
    >
      <Combobox.Label fontWeight="bold">{labels.ground}</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input
          bg="bg"
          placeholder={
            value.length ? fill(labels.groundSelected, { count: String(value.length) }) : labels.groundPlaceholder
          }
        />
        <Combobox.IndicatorGroup>
          <Combobox.ClearTrigger />
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner>
          <Combobox.Content>
            <Combobox.Empty>{labels.groundNoResults}</Combobox.Empty>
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
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState(() => {
    // The map dialog links here with ?country=<code>
    const requested = searchParams.get('country') ?? '';
    return countries.some((option) => option.value === requested) ? requested : '';
  });
  const [minLength, setMinLength] = useState('');
  const [ground, setGround] = useState<string[]>([]);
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
      // Any of the picked ground conditions
      (!ground.length || ground.some((value) => item.ground.includes(value)))
  );
  const visible = matching.slice(0, pages * batch);
  const hasMore = visible.length < matching.length;
  const filtered = !!(needle || country || minLength || ground.length);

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
            placeholder={labels.minLengthPlaceholder}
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
          labels={labels}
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
            setGround([]);
            setResets((value) => value + 1);
            restart();
          }}
        >
          <LuRotateCcw />
          {labels.reset}
        </Button>
        {ground.length > 0 && (
          <Flex gridColumn="1 / -1" wrap="wrap" gap="2">
            {ground.map((value) => (
              <Badge
                key={value}
                size="lg"
                colorPalette="yellow"
                bg="yellow.100"
                color="yellow.800"
                fontWeight="bold"
                rounded="full"
                pe="1"
              >
                {value}
                <chakra.button
                  type="button"
                  aria-label={fill(labels.groundRemove, { item: value })}
                  display="inline-flex"
                  p="1"
                  rounded="full"
                  cursor="pointer"
                  _hover={{ bg: 'yellow.200' }}
                  onClick={() => {
                    setGround((current) => current.filter((item) => item !== value));
                    restart();
                  }}
                >
                  <LuX />
                </chakra.button>
              </Badge>
            ))}
          </Flex>
        )}
      </Grid>
      {matching.length === 0 && <NoProjects text={labels.noMatch} />}
      <Grid templateColumns={columns} gap={gap}>
        {visible.map((item) => (
          <Box key={item.id}>{item.card}</Box>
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
