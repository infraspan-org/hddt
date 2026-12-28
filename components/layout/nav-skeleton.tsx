import { Box, Container, Flex, HStack, Skeleton } from '@chakra-ui/react';

// Same bar as NavBar (nav-bar.tsx), shown while the Site texts load
export function NavSkeleton() {
  return (
    <>
      <Box
        as="header"
        position="fixed"
        top={0}
        insetX={0}
        zIndex="sticky"
        h="20"
        bg={{ base: 'white', _dark: 'gray.900' }}
        borderBottomWidth="1px"
        borderColor="border"
        boxShadow="sm"
      >
        <Container maxW="none" h="full" px="0">
          <Flex h="full" align="center" justify="space-between" gap={4} mx="6">
            <Skeleton h="10" w="36" />
            <HStack gap={2}>
              <Skeleton display={{ base: 'none', md: 'block' }} h="10" w="36" rounded="full" />
              <Skeleton boxSize="10" rounded="full" />
              <Skeleton boxSize="10" rounded="full" />
            </HStack>
          </Flex>
        </Container>
      </Box>
      <Box h="20" aria-hidden />
    </>
  );
}
