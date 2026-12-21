import { Box, Container, Link as ChakraLink, Image, Stack, Text } from '@chakra-ui/react';
import Link from 'next/link';
import { Suspense } from 'react';
import { pickLocaleForCountry } from '@/lib/i18n';
import { navItems, operationItems } from '@/lib/routes';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function FooterContent({ lang, siteText, year }: { lang: string; siteText?: SiteText; year?: number }) {
  return (
    <Box as="footer" role="contentinfo" bg="secondary.900" color="primary.50">
      <Container maxW="6xl" pt={{ base: 10, md: 14 }} pb={6} px="0">
        <Box mx={{ base: 5, sm: 9, md: 14 }}>
          <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" gap={{ base: 6, md: 10 }}>
            <Box
              asChild
              bg="white"
              p={3}
              alignSelf="flex-start"
              maxW="100%"
              borderRadius="16px"
              boxShadow="0px 8px 24px {colors.white/33}"
            >
              <Link href={`/${lang}`} aria-label={t(siteText, 'nav_home', lang)}>
                <Image
                  src="/logo.png"
                  alt="HDDT International"
                  h="auto"
                  maxH={10}
                  w="auto"
                  maxW="100%"
                  objectFit="contain"
                  display="block"
                />
              </Link>
            </Box>
            <Stack
              as="nav"
              aria-label="Footer"
              direction={{ base: 'column', sm: 'row' }}
              gap={{ base: 6, md: 10 }}
              w={{ base: '100%', md: 'auto' }}
            >
              <LinkColumn
                heading={t(siteText, 'footer_explore_heading', lang)}
                links={navItems.map(({ href, key }) => ({
                  key,
                  href: `/${lang}${href}`,
                  label: t(siteText, key, lang),
                }))}
              />
              <LinkColumn
                heading={t(siteText, 'footer_operations_heading', lang)}
                links={operationItems.map(({ country, key }) => ({
                  key,
                  href: `/${pickLocaleForCountry(country, lang) ?? lang}`,
                  label: t(siteText, key, lang),
                }))}
              />
            </Stack>
          </Stack>
          <Text as="small" display="block" color="whiteAlpha.800" fontSize="xs" mt={10} pt={3.5}>
            © {year ? `${year} ` : ''}
            {t(siteText, 'footer_company_name', lang)}
          </Text>
        </Box>
      </Container>
    </Box>
  );
}

function LinkColumn({ heading, links }: { heading: string; links: { key: string; href: string; label: string }[] }) {
  return (
    <Stack gap={3} flex={{ sm: 1, md: 'none' }} minW={{ md: '40' }}>
      <Text fontWeight="semibold" fontSize="md" color="accent.50">
        {heading}
      </Text>
      {links.map(({ key, href, label }) => (
        <Box key={key}>
          <ChakraLink asChild color="white" fontSize="sm" _hover={{ textDecoration: 'underline' }}>
            <Link href={href}>{label}</Link>
          </ChakraLink>
        </Box>
      ))}
    </Stack>
  );
}

async function CmsFooter({ lang }: { lang: string }) {
  const siteText = await getSiteText();
  return <FooterContent lang={lang} siteText={siteText} year={new Date().getFullYear()} />;
}

export function Footer({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<FooterContent lang={lang} />}>
      <CmsFooter lang={lang} />
    </Suspense>
  );
}
