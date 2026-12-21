import { Link as ChakraLink, type LinkProps } from '@chakra-ui/react';

// Small uppercase link with a dot, shown above section headings
export function SectionBullet({ href, children, ...props }: LinkProps & { href: string }) {
  return (
    <ChakraLink
      href={href}
      mb="6"
      fontWeight="bold"
      textTransform="uppercase"
      fontSize="md"
      display="inline-flex"
      alignItems="center"
      gap="2"
      _before={{ content: '""', boxSize: '2', rounded: 'full', bg: 'secondary.solid' }}
      {...props}
    >
      {children}
    </ChakraLink>
  );
}
