'use client';

import { ActionBar, Button, Checkbox, Portal, Table } from '@chakra-ui/react';
import Link from 'next/link';
import { useState } from 'react';
import { LuMail, LuTag } from 'react-icons/lu';
import { ListEmptyState } from '@/components/ui/list-empty-state';

export type EquipmentRow = { id: string; name: string; model: string; year: string; price: string };

export type EquipmentTableLabels = {
  name: string;
  model: string;
  year: string;
  price: string;
  selectAll: string;
  selectRow: string;
  // Contains {count}
  selected: string;
  inquire: string;
  empty: string;
};

export function EquipmentTable({
  rows,
  labels,
  contactHref,
}: {
  rows: EquipmentRow[];
  labels: EquipmentTableLabels;
  contactHref: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const empty = rows.length === 0;
  const all = !empty && selected.length === rows.length;
  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => (checked ? [...current, id] : current.filter((value) => value !== id)));

  return (
    <>
      <Table.ScrollArea mt="8" borderWidth="1px" rounded="lg">
        <Table.Root variant="line" interactive={!empty}>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader w="6">
                <Checkbox.Root
                  size="sm"
                  colorPalette="secondary"
                  aria-label={labels.selectAll}
                  disabled={empty}
                  checked={all ? true : selected.length > 0 ? 'indeterminate' : false}
                  onCheckedChange={(e) => setSelected(e.checked ? rows.map((row) => row.id) : [])}
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control />
                </Checkbox.Root>
              </Table.ColumnHeader>
              <Table.ColumnHeader>{labels.name}</Table.ColumnHeader>
              <Table.ColumnHeader>{labels.model}</Table.ColumnHeader>
              <Table.ColumnHeader>{labels.year}</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="end">{labels.price}</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {empty && (
              <Table.Row>
                <Table.Cell colSpan={5}>
                  <ListEmptyState icon={<LuTag />} title={labels.empty} />
                </Table.Cell>
              </Table.Row>
            )}
            {rows.map((row) => (
              <Table.Row key={row.id} data-selected={selected.includes(row.id) ? '' : undefined}>
                <Table.Cell>
                  <Checkbox.Root
                    size="sm"
                    colorPalette="secondary"
                    aria-label={`${labels.selectRow} ${row.name}`}
                    checked={selected.includes(row.id)}
                    onCheckedChange={(e) => toggle(row.id, !!e.checked)}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                  </Checkbox.Root>
                </Table.Cell>
                <Table.Cell fontWeight="semibold">{row.name}</Table.Cell>
                <Table.Cell>{row.model}</Table.Cell>
                <Table.Cell>{row.year}</Table.Cell>
                <Table.Cell textAlign="end" whiteSpace="nowrap">
                  {row.price}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </Table.ScrollArea>
      <ActionBar.Root open={selected.length > 0} closeOnInteractOutside={false}>
        <Portal>
          <ActionBar.Positioner>
            <ActionBar.Content>
              <ActionBar.SelectionTrigger>
                {labels.selected.replace('{count}', String(selected.length))}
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
