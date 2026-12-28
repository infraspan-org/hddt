import { Box, type BoxProps, Image } from '@chakra-ui/react';
import Link from 'next/link';

// The company logo on a white box, linking to the home page. Used in the navbar and footer.
export function LogoLink({
  href,
  label,
  alignSelf = 'flex-start',
  maxW = 'full',
  id,
}: {
  href: string;
  label: string;
  alignSelf?: string;
  maxW?: BoxProps['maxW'];
  id?: string;
}) {
  return (
    <Box asChild alignSelf={alignSelf} maxW={maxW}>
      <Link id={id} href={href} aria-label={label}>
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
