import { EmptyState, type EmptyStateRootProps } from '@chakra-ui/react';
import { LuBinoculars } from 'react-icons/lu';

// Shown in place of a CMS list (cards, carousel, table, gallery…) that has no items
export function ListEmptyState({
  title,
  icon = <LuBinoculars />,
  ...props
}: { title: string; icon?: React.ReactNode } & Omit<EmptyStateRootProps, 'title'>) {
  return (
    <EmptyState.Root size="lg" {...props}>
      <EmptyState.Content>
        <EmptyState.Indicator>{icon}</EmptyState.Indicator>
        <EmptyState.Title textAlign="center" fontWeight="medium">
          {title}
        </EmptyState.Title>
      </EmptyState.Content>
    </EmptyState.Root>
  );
}
