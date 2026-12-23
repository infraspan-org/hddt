import { Box, type BoxProps, Image } from '@chakra-ui/react';
import Link from 'next/link';

// The company logo on a white box, linking to the home page. Used in the navbar and footer.
export function LogoLink({
  href,
  label,
  alignSelf = 'flex-start',
  maxW = 'full',
}: {
  href: string;
  label: string;
  alignSelf?: string;
  maxW?: BoxProps['maxW'];
}) {
  return (
    <Box asChild alignSelf={alignSelf} maxW={maxW}>
      <Link href={href} aria-label={label}>
        <Image
          src="/logo.png"
          alt="HDDT International"
          h="auto"
          maxH={10}
          w="auto"
          maxW="full"
          objectFit="contain"
          display="block"
        />
      </Link>
    </Box>
  );
}
