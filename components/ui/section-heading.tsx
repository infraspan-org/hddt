import { Box, type BoxProps, Link as ChakraLink } from '@chakra-ui/react';

// A section heading that is also its own anchor link. A faint # appears on hover or focus.
export function SectionHeading({ href, children, ...props }: BoxProps & { href: string }) {
  return (
    <Box as="h2" scrollMarginTop="24" {...props}>
      <ChakraLink
        href={href}
        color="inherit"
        fontWeight="inherit"
        _hover={{ textDecoration: 'none', _after: { opacity: 0.5 } }}
        _focusVisible={{ _after: { opacity: 0.5 } }}
        _after={{ content: '"#"', marginStart: '0.3em', color: 'brand.fg', opacity: 0, transition: 'opacity 0.2s' }}
      >
        {children}
      </ChakraLink>
    </Box>
  );
}
