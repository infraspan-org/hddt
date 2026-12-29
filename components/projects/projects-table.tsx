'use client';

import {
  Box,
  Button,
  ButtonGroup,
  chakra,
  CloseButton,
  Combobox,
  Dialog,
  Field,
  Flex,
  IconButton,
  Input,
  InputGroup,
  NativeSelect,
  Pagination,
  Portal,
  Skeleton,
  Stack,
  Table,
  Tag,
  Text,
  useFilter,
  useListCollection,
} from '@chakra-ui/react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useId, useLayoutEffect, useState } from 'react';
import {
  LuArrowDown,
  LuArrowUp,
  LuArrowUpDown,
  LuChevronLeft,
  LuChevronRight,
  LuExternalLink,
  LuFilter,
  LuRotateCcw,
  LuSave,
  LuSearch,
} from 'react-icons/lu';
import { ListEmptyState } from '@/components/ui/list-empty-state';
import { groundTagProps } from '@/components/ui/ground-tag';
import { fill } from '@/lib/template';

export type ProjectRow = {
  id: string;
  href: string;
  crossingId: string;
  title: string;
  year: number | null;
  // ISO code, used by the country filter
  country: string | null;
  // Shown in the Country column, in the page's language
  countryName: string;
  // Metres
  length: number | null;
  pipeDuct: string;
  ground: string[];
  // Lower case title, summary and reference ID, for the search box
  search: string;
};

type Labels = {
  search: string;
  searchPlaceholder: string;
  filters: string;
  save: string;
  close: string;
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
  crossingId: string;
  title: string;
  year: string;
  length: string;
  pipeDuct: string;
  actions: string;
  view: string;
  // Optional text under the table
  caption: string;
  pagination: string;
  previous: string;
  next: string;
  // Contains {page}
  page: string;
  // Contains {start}, {end} and {count}
  range: string;
  empty: string;
  noMatch: string;
};

type Props = {
  rows: ProjectRow[];
  countries: { value: string; label: string }[];
  grounds: string[];
  lang: string;
  labels: Labels;
  // Server-rendered download button, shown at the end of the search bar
  download?: React.ReactNode;
};

type Filters = { country: string; minLength: string; ground: string[] };
type SortKey = 'year' | 'countryName' | 'title' | 'crossingId' | 'length';
type Sort = { key: SortKey; direction: 'asc' | 'desc' } | null;

const PAGE_SIZE = 10;
const NO_FILTERS: Filters = { country: '', minLength: '', ground: [] };
const COLUMN_COUNT = 8;
// The project title column is the wide one
const TITLE_COLUMN = 2;

const activeCount = (filters: Filters) =>
  (filters.country ? 1 : 0) + (filters.minLength ? 1 : 0) + (filters.ground.length ? 1 : 0);

// "MIXED GROUND" or "mixed ground" -> "Mixed ground"
const sentenceCase = (value: string, lang: string) =>
  value.charAt(0).toLocaleUpperCase(lang) + value.slice(1).toLocaleLowerCase(lang);

// Empty values always go last, whichever way the column is sorted
function compareRows(a: ProjectRow, b: ProjectRow, sort: NonNullable<Sort>, collator: Intl.Collator) {
  const x = a[sort.key];
  const y = b[sort.key];
  const xEmpty = x === null || x === '';
  const yEmpty = y === null || y === '';
  if (xEmpty || yEmpty) return xEmpty === yEmpty ? 0 : xEmpty ? 1 : -1;
  const result = typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y));
  return sort.direction === 'asc' ? result : -result;
}

// Brand-coloured header cells
const headerProps = { bg: 'brand.solid', color: 'brand.contrast', borderColor: 'brand.solid' } as const;

// Sticky to the right edge, so the link stays in view while the table scrolls sideways
const stickyEnd = {
  position: 'sticky',
  insetEnd: 0,
  zIndex: 1,
  bg: 'bg',
  borderStartWidth: '1px',
  textAlign: 'center',
} as const;

// Same layout as ProjectsTable, shown while the projects load
export function ProjectsTableSkeleton() {
  return (
    <Stack gap="4" w="full">
      <Flex gap="3" wrap={{ base: 'wrap', md: 'nowrap' }}>
        <Skeleton h="10" flex="1" minW={{ base: 'full', md: '0' }} />
        <Skeleton h="10" w="28" />
        <Skeleton h="10" w="56" />
      </Flex>
      <Table.ScrollArea borderWidth="1px" rounded="lg">
        <Table.Root minW="4xl">
          <Table.Header>
            <Table.Row>
              {Array.from({ length: COLUMN_COUNT }, (_, i) => (
                <Table.ColumnHeader key={i} {...headerProps}>
                  <Skeleton h="4" w={i === TITLE_COLUMN ? '24' : '14'} opacity="0.5" />
                </Table.ColumnHeader>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {Array.from({ length: PAGE_SIZE }, (_, row) => (
              <Table.Row key={row}>
                {Array.from({ length: COLUMN_COUNT }, (_, i) => (
                  <Table.Cell key={i}>
                    <Skeleton h="5" w={i === TITLE_COLUMN ? '48' : i === COLUMN_COUNT - 1 ? '8' : '16'} />
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Table.ScrollArea>
      <Flex justify="space-between" align="center" gap="4" wrap="wrap">
        <Skeleton h="5" w="32" />
        <Skeleton h="8" w="56" />
      </Flex>
    </Stack>
  );
}

function GroundCombobox({
  grounds,
  value,
  onChange,
  lang,
  labels,
}: {
  grounds: string[];
  value: string[];
  onChange: (value: string[]) => void;
  lang: string;
  labels: Labels;
}) {
  const { contains } = useFilter({ sensitivity: 'base' });
  const { collection, filter } = useListCollection({
    initialItems: grounds.map((ground) => ({ label: sentenceCase(ground, lang), value: ground })),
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
      {/* Not portalled: inside the dialog's focus trap */}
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
    </Combobox.Root>
  );
}

function FiltersDialog({
  applied,
  onApply,
  countries,
  grounds,
  lang,
  labels,
  disabled,
}: {
  applied: Filters;
  onApply: (filters: Filters) => void;
  countries: Props['countries'];
  grounds: string[];
  lang: string;
  labels: Labels;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Filters>(applied);
  // Changing it remounts the ground combobox, which clears its typed text
  const [resets, setResets] = useState(0);
  const count = activeCount(applied);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(event) => {
        // Each time it opens, the controls start from the filters in use
        if (event.open) {
          setDraft(applied);
          setResets((value) => value + 1);
        }
        setOpen(event.open);
      }}
      placement="center"
      scrollBehavior="inside"
    >
      <Dialog.Trigger asChild>
        <Button variant="outline" disabled={disabled} flexShrink={0}>
          <LuFilter />
          {labels.filters}
          {count > 0 && (
            <Tag.Root colorPalette="secondary" variant="solid" rounded="full" size="md" fontWeight="medium">
              <Tag.Label>{count}</Tag.Label>
            </Tag.Root>
          )}
        </Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content mx="4">
            <Dialog.Header>
              <Dialog.Title>{labels.filters}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="5">
                <Field.Root>
                  <Field.Label fontWeight="bold">{labels.country}</Field.Label>
                  <NativeSelect.Root variant="outline">
                    <NativeSelect.Field
                      bg="bg"
                      value={draft.country}
                      onChange={(event) => setDraft((current) => ({ ...current, country: event.target.value }))}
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
                    value={draft.minLength}
                    placeholder={labels.minLengthPlaceholder}
                    onChange={(event) => setDraft((current) => ({ ...current, minLength: event.target.value }))}
                  />
                </Field.Root>
                <Stack gap="3">
                  <GroundCombobox
                    key={resets}
                    grounds={grounds}
                    value={draft.ground}
                    lang={lang}
                    labels={labels}
                    onChange={(ground) => setDraft((current) => ({ ...current, ground }))}
                  />
                  {draft.ground.length > 0 && (
                    <Flex wrap="wrap" gap="2">
                      {draft.ground.map((value) => (
                        <Tag.Root key={value} size="md" {...groundTagProps} rounded="full">
                          <Tag.Label>{value}</Tag.Label>
                          <Tag.EndElement>
                            <Tag.CloseTrigger
                              aria-label={fill(labels.groundRemove, { item: value })}
                              rounded="full"
                              cursor="pointer"
                              _hover={{ bg: { base: 'yellow.200', _dark: 'yellow.800' } }}
                              onClick={() =>
                                setDraft((current) => ({
                                  ...current,
                                  ground: current.ground.filter((item) => item !== value),
                                }))
                              }
                            />
                          </Tag.EndElement>
                        </Tag.Root>
                      ))}
                    </Flex>
                  )}
                </Stack>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button
                variant="outline"
                disabled={!count && !activeCount(draft)}
                onClick={() => {
                  setDraft(NO_FILTERS);
                  setResets((value) => value + 1);
                  onApply(NO_FILTERS);
                  setOpen(false);
                }}
              >
                <LuRotateCcw />
                {labels.reset}
              </Button>
              <Button
                colorPalette="secondary"
                onClick={() => {
                  onApply(draft);
                  setOpen(false);
                }}
              >
                <LuSave />
                {labels.save}
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" rounded="full" aria-label={labels.close} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

function SortableHeader({
  column,
  sort,
  onSort,
  children,
  textAlign,
}: {
  column: SortKey;
  sort: Sort;
  onSort: (column: SortKey) => void;
  children: React.ReactNode;
  textAlign?: 'end';
}) {
  const direction = sort?.key === column ? sort.direction : null;
  const Icon = direction === 'asc' ? LuArrowUp : direction === 'desc' ? LuArrowDown : LuArrowUpDown;
  return (
    <Table.ColumnHeader
      aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}
      textAlign={textAlign}
      whiteSpace="nowrap"
      {...headerProps}
    >
      <chakra.button
        type="button"
        className="group"
        display="inline-flex"
        alignItems="center"
        gap="1.5"
        fontWeight="inherit"
        cursor="pointer"
        rounded="sm"
        flexDirection={textAlign === 'end' ? 'row-reverse' : undefined}
        _focusVisible={{ outline: '2px solid', outlineColor: 'brand.contrast', outlineOffset: '2px' }}
        onClick={() => onSort(column)}
      >
        {children}
        <Box as="span" opacity={direction ? 1 : 0.6} _groupHover={{ opacity: 1 }} aria-hidden>
          <Icon />
        </Box>
      </chakra.button>
    </Table.ColumnHeader>
  );
}

export function ProjectsTable({ rows, countries, grounds, lang, labels, download }: Props) {
  const searchParams = useSearchParams();
  const captionId = useId();
  // The map dialog links here with ?country=<code>
  const requestedCountry = searchParams.get('country') ?? '';
  const filtersFromUrl = (): Filters => ({
    ...NO_FILTERS,
    country: countries.some((option) => option.value === requestedCountry) ? requestedCountry : '',
  });
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(filtersFromUrl);
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(1);
  // The ?country the table was last set up from. Next.js keeps this page alive (hidden) after you leave it,
  // so leaving clears it, and every visit starts fresh from its own URL.
  const [urlCountry, setUrlCountry] = useState<string | null>(requestedCountry);
  if (urlCountry !== requestedCountry) {
    setUrlCountry(requestedCountry);
    setFilters(filtersFromUrl());
    setQuery('');
    setSort(null);
    setPage(1);
  }
  useLayoutEffect(() => () => setUrlCountry(null), []);

  const needle = query.trim().toLowerCase();
  const min = Number(filters.minLength) || 0;
  const matching = rows.filter(
    (row) =>
      (!needle || row.search.includes(needle)) &&
      (!filters.country || row.country === filters.country) &&
      (!min || (row.length ?? 0) >= min) &&
      // Any of the picked ground conditions
      (!filters.ground.length || filters.ground.some((value) => row.ground.includes(value)))
  );
  if (sort) {
    const collator = new Intl.Collator(lang, { numeric: true, sensitivity: 'base' });
    matching.sort((a, b) => compareRows(a, b, sort, collator));
  }
  const pageCount = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = matching.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // Ascending, then descending, then back to the CMS order
  const onSort = (key: SortKey) => {
    setSort((value) =>
      value?.key !== key ? { key, direction: 'asc' } : value.direction === 'asc' ? { key, direction: 'desc' } : null
    );
    setPage(1);
  };

  return (
    <Stack gap="4" w="full">
      <Flex gap="3" wrap={{ base: 'wrap', md: 'nowrap' }} align="end">
        <Field.Root flex="1" minW={{ base: 'full', md: '0' }}>
          <Field.Label srOnly>{labels.search}</Field.Label>
          <InputGroup startElement={<LuSearch />}>
            <Input
              type="search"
              bg="bg"
              value={query}
              placeholder={labels.searchPlaceholder}
              disabled={rows.length === 0}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </InputGroup>
        </Field.Root>
        <FiltersDialog
          applied={filters}
          onApply={(value) => {
            setFilters(value);
            setPage(1);
          }}
          countries={countries}
          grounds={grounds}
          lang={lang}
          labels={labels}
          disabled={rows.length === 0}
        />
        {download}
      </Flex>
      <Table.ScrollArea borderWidth="1px" rounded="lg">
        <Table.Root minW="4xl" aria-describedby={labels.caption ? captionId : undefined}>
          <Table.Header>
            <Table.Row>
              <SortableHeader column="year" sort={sort} onSort={onSort} textAlign="end">
                {labels.year}
              </SortableHeader>
              <SortableHeader column="countryName" sort={sort} onSort={onSort}>
                {labels.country}
              </SortableHeader>
              <SortableHeader column="title" sort={sort} onSort={onSort}>
                {labels.title}
              </SortableHeader>
              <SortableHeader column="crossingId" sort={sort} onSort={onSort}>
                {labels.crossingId}
              </SortableHeader>
              <Table.ColumnHeader whiteSpace="nowrap" {...headerProps}>
                {labels.pipeDuct}
              </Table.ColumnHeader>
              <SortableHeader column="length" sort={sort} onSort={onSort} textAlign="end">
                {labels.length}
              </SortableHeader>
              <Table.ColumnHeader whiteSpace="nowrap" {...headerProps}>
                {labels.ground}
              </Table.ColumnHeader>
              <Table.ColumnHeader {...stickyEnd} {...headerProps} w="1">
                <chakra.span srOnly>{labels.actions}</chakra.span>
              </Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {visible.length === 0 && (
              <Table.Row>
                <Table.Cell colSpan={COLUMN_COUNT}>
                  <ListEmptyState title={rows.length === 0 ? labels.empty : labels.noMatch} />
                </Table.Cell>
              </Table.Row>
            )}
            {visible.map((row) => (
              <Table.Row key={row.id}>
                <Table.Cell textAlign="end">{row.year ?? '–'}</Table.Cell>
                <Table.Cell whiteSpace="nowrap" fontWeight="semibold">
                  {row.countryName || '–'}
                </Table.Cell>
                <Table.Cell minW="64">{row.title}</Table.Cell>
                <Table.Cell whiteSpace="nowrap">{row.crossingId || '–'}</Table.Cell>
                <Table.Cell whiteSpace="nowrap">{row.pipeDuct || '–'}</Table.Cell>
                <Table.Cell textAlign="end" whiteSpace="nowrap">
                  {row.length != null ? `${row.length.toLocaleString(lang)} m` : '–'}
                </Table.Cell>
                <Table.Cell minW="48">
                  {row.ground.length ? (
                    <Flex wrap="wrap" gap="1.5">
                      {row.ground.map((condition) => (
                        <Tag.Root key={condition} size="sm" minH="4" px="1" {...groundTagProps}>
                          <Tag.Label textStyle="2xs">{condition}</Tag.Label>
                        </Tag.Root>
                      ))}
                    </Flex>
                  ) : (
                    '–'
                  )}
                </Table.Cell>
                <Table.Cell {...stickyEnd} py="1">
                  <IconButton asChild variant="ghost" size="sm" colorPalette="secondary" rounded="full">
                    <Link href={row.href} aria-label={`${labels.view}: ${row.title}`}>
                      <LuExternalLink />
                    </Link>
                  </IconButton>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Table.ScrollArea>
      {labels.caption && (
        <Text id={captionId} fontSize="sm" color="fg.muted">
          {labels.caption}
        </Text>
      )}
      {matching.length > 0 && (
        <Pagination.Root
          count={matching.length}
          pageSize={PAGE_SIZE}
          page={current}
          onPageChange={(event) => setPage(event.page)}
          translations={{
            rootLabel: labels.pagination,
            prevTriggerLabel: labels.previous,
            nextTriggerLabel: labels.next,
            itemLabel: ({ page: value }) => fill(labels.page, { page: String(value) }),
          }}
        >
          <Flex justify="space-between" align="center" gap="4" wrap="wrap">
            <Pagination.PageText
              fontSize="sm"
              color="fg.muted"
              format={({ pageRange, count }) =>
                fill(labels.range, {
                  start: String(pageRange.start + 1),
                  end: String(Math.min(pageRange.end, count)),
                  count: String(count),
                })
              }
            />
            <ButtonGroup variant="ghost" size="sm" attached={false}>
              <Pagination.PrevTrigger asChild>
                <IconButton>
                  <LuChevronLeft />
                </IconButton>
              </Pagination.PrevTrigger>
              <Pagination.Items
                render={(item) => (
                  <IconButton variant={{ base: 'ghost', _selected: 'outline' }}>{item.value}</IconButton>
                )}
              />
              <Pagination.NextTrigger asChild>
                <IconButton>
                  <LuChevronRight />
                </IconButton>
              </Pagination.NextTrigger>
            </ButtonGroup>
          </Flex>
        </Pagination.Root>
      )}
    </Stack>
  );
}
