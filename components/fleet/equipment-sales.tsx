'use client';

import { ActionBar, Box, Button, Card, Flex, Portal, SimpleGrid, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { useState } from 'react';
import { LuCheck, LuMail, LuPlus, LuTag, LuTruck } from 'react-icons/lu';
import { CmsImage as Image } from '@/components/ui/cms-image';
import { ListEmptyState } from '@/components/ui/list-empty-state';
import { fill } from '@/lib/template';

export type EquipmentSaleItem = {
  id: string;
  name: string;
  description: string;
  image: string | null;
};

export type EquipmentSalesLabels = {
  select: string;
  selected: string;
  // Contains {count}
  selectedCount: string;
  inquire: string;
  empty: string;
};

const columns = { base: 1, sm: 2, lg: 3 };

function EquipmentSaleCard({
  item,
  labels,
  selected,
  onToggle,
}: {
  item: EquipmentSaleItem;
  labels: EquipmentSalesLabels;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <Card.Root
      variant="subtle"
      overflow="hidden"
      h="full"
      outline="2px solid"
      outlineColor={selected ? 'secondary.solid' : 'transparent'}
      transition="outline-color 0.2s"
    >
      <Box position="relative" aspectRatio="4/3" bg="bg.emphasized">
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 62em) 33vw, (min-width: 30em) 50vw, 100vw"
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <Flex h="full" align="center" justify="center" color="fg.subtle" fontSize="5xl" aria-hidden>
            <LuTruck />
          </Flex>
        )}
      </Box>
      <Card.Body gap="3">
        <Card.Title asChild fontSize="xl">
          <h3>{item.name}</h3>
        </Card.Title>
        {item.description && (
          <Card.Description lineClamp={3} color="fg.muted">
            {item.description}
          </Card.Description>
        )}
      </Card.Body>
      <Card.Footer>
        <Button
          w="full"
          colorPalette="secondary"
          variant={selected ? 'solid' : 'outline'}
          aria-pressed={selected}
          onClick={onToggle}
        >
          {selected ? <LuCheck /> : <LuPlus />}
          {selected ? labels.selected : labels.select}
          <Text as="span" srOnly>
            {item.name}
          </Text>
        </Button>
      </Card.Footer>
    </Card.Root>
  );
}

export function EquipmentSales({
  items,
  labels,
  contactHref,
}: {
  items: EquipmentSaleItem[];
  labels: EquipmentSalesLabels;
  contactHref: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  if (items.length === 0) return <ListEmptyState mt="8" icon={<LuTag />} title={labels.empty} />;

  return (
    <>
      <SimpleGrid mt="8" columns={columns} gap={{ base: '4.5', md: '6' }}>
        {items.map((item) => (
          <EquipmentSaleCard
            key={item.id}
            item={item}
            labels={labels}
            selected={selected.includes(item.id)}
            onToggle={() => toggle(item.id)}
          />
        ))}
      </SimpleGrid>
      <ActionBar.Root open={selected.length > 0} closeOnInteractOutside={false}>
        <Portal>
          <ActionBar.Positioner>
            <ActionBar.Content>
              <ActionBar.SelectionTrigger>
                {fill(labels.selectedCount, { count: String(selected.length) })}
              </ActionBar.SelectionTrigger>
              <ActionBar.Separator />
              <Button asChild colorPalette="secondary" size="sm">
                <Link
                  href={`${contactHref}${selected.length ? `&equipment=${encodeURIComponent(selected.join(','))}` : ''}`}
                >
                  <LuMail />
                  {labels.inquire}
                </Link>
              </Button>
            </ActionBar.Content>
          </ActionBar.Positioner>
        </Portal>
      </ActionBar.Root>
    </>
  );
}
