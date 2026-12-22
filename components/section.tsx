import { Container, Flex, type FlexProps } from '@chakra-ui/react';
import { Children, cloneElement, isValidElement, type ReactElement } from 'react';

export type SectionTone = 'odd' | 'even' | 'accent';

const backgrounds = {
  odd: { bg: { base: 'gray.100', _dark: 'gray.900' }, color: 'fg' },
  even: { bg: { base: 'white', _dark: 'gray.950' }, color: 'fg' },
  accent: { bg: { base: 'brand.subtle', _dark: 'brand.900/25' }, color: 'fg' },
} as const;

type SectionProps = Omit<FlexProps, 'content'> & {
  tone?: SectionTone;
  // Props for the inner row that sits between the same side margins as the header and footer
  contentProps?: FlexProps;
};

// Full-width page section. Use it inside <Sections> so `tone` is set automatically.
export function Section({ tone = 'odd', contentProps, children, ...props }: SectionProps) {
  return (
    <Flex as="section" direction="column" {...backgrounds[tone]} {...props}>
      <Container maxW="none" flex="1" minH="0" px="0" display="flex" flexDirection="column">
        <Flex mx={{ base: 5, sm: 9, md: 14 }} flex="1" minH="0" {...contentProps}>
          {children}
        </Flex>
      </Container>
    </Flex>
  );
}

type ToneProps = { tone?: SectionTone; accent?: boolean };

// Alternates the background of its sections: odd (tinted), even (plain), odd, ...
// A child with the `accent` prop gets the accent background and is skipped in the count.
// Each child must accept `tone` and pass it to <Section>.
export function Sections({ children }: { children: React.ReactNode }) {
  let position = 0;
  return Children.map(children, (child) => {
    if (!isValidElement<ToneProps>(child)) return child;
    const tone: SectionTone = child.props.accent ? 'accent' : position++ % 2 === 0 ? 'odd' : 'even';
    return cloneElement(child as ReactElement<ToneProps>, { tone });
  });
}
