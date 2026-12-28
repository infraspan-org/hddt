import { Container, Flex, type FlexProps } from '@chakra-ui/react';

export const pageBackground = { base: 'white', _dark: 'gray.900' } as const;

type SectionProps = Omit<FlexProps, 'content'> & {
  // Props for the inner row that sits between the same side margins as the header and footer
  contentProps?: FlexProps;
  // Set to false to skip the fade-up on scroll (components/layout/scroll-reveal.tsx)
  reveal?: boolean;
};

// Full-width page section on the shared page background
export function Section({ contentProps, reveal = true, children, ...props }: SectionProps) {
  return (
    <Flex as="section" direction="column" bg={pageBackground} color="fg" {...props}>
      <Container maxW="none" flex="1" minH="0" px="0" display="flex" flexDirection="column">
        <Flex
          mx={{ base: 5, sm: 9, md: 14 }}
          flex="1"
          minH="0"
          data-reveal-root={reveal ? '' : undefined}
          {...contentProps}
        >
          {children}
        </Flex>
      </Container>
    </Flex>
  );
}
