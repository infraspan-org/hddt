import { Box, Heading, Link as ChakraLink, List, Stack, Text, type StackProps } from '@chakra-ui/react';
import { PortableText, type PortableTextBlock, type PortableTextComponents } from 'next-sanity';
import { CmsImage as Image } from '@/components/cms-image';

// Rich text from Sanity (`localized_blocks`). A plain string (content saved before a field became rich text)
// is shown as paragraphs split on blank lines.
export type RichTextValue = PortableTextBlock[] | string | null | undefined;

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <Text>{children}</Text>,
    h2: ({ children }) => (
      <Heading as="h2" fontSize="2xl" mt="4">
        {children}
      </Heading>
    ),
    h3: ({ children }) => (
      <Heading as="h3" fontSize="xl" mt="2">
        {children}
      </Heading>
    ),
    h4: ({ children }) => (
      <Heading as="h4" fontSize="lg">
        {children}
      </Heading>
    ),
    blockquote: ({ children }) => (
      <Box as="blockquote" borderStartWidth="4px" borderColor="secondary.solid" ps="4" fontStyle="italic">
        {children}
      </Box>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <List.Root as="ul" ps="5" gap="2">
        {children}
      </List.Root>
    ),
    number: ({ children }) => (
      <List.Root as="ol" ps="5" gap="2">
        {children}
      </List.Root>
    ),
  },
  listItem: ({ children }) => <List.Item>{children}</List.Item>,
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? '';
      const external = /^https?:\/\//.test(href);
      return (
        <ChakraLink
          href={href}
          color="secondary.fg"
          textDecoration="underline"
          {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
        >
          {children}
        </ChakraLink>
      );
    },
  },
  types: {
    // The query adds `url` to image blocks
    image: ({ value }: { value: { url?: string } }) =>
      value.url ? (
        <Box position="relative" aspectRatio="wide" bg="bg.muted" overflow="hidden" rounded="md">
          <Image src={value.url} alt="" fill sizes="(min-width: 56em) 896px, 100vw" style={{ objectFit: 'contain' }} />
        </Box>
      ) : null,
  },
};

// The Stack's gap is the space between paragraphs, headings, lists and images
export function RichText({ value, ...props }: { value: RichTextValue } & StackProps) {
  if (!value?.length) return null;
  return (
    <Stack gap="5" {...props}>
      {typeof value === 'string' ? (
        value
          .split(/\n\s*\n/)
          .filter((paragraph) => paragraph.trim())
          .map((paragraph, index) => (
            <Text key={index} whiteSpace="pre-line">
              {paragraph.trim()}
            </Text>
          ))
      ) : (
        <PortableText value={value} components={components} />
      )}
    </Stack>
  );
}
