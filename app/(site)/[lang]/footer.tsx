import { Box, Container, Link as ChakraLink, Skeleton, Stack, Text } from '@chakra-ui/react';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { Suspense } from 'react';
import { pageBackground } from '@/components/section';
import { navItems } from '@/lib/routes';
import { toLanguageId } from '@/sanity/env';
import { getCountries, type Country } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteText } from '@/sanity/lib/siteText';

function FooterContent({
  lang,
  siteText,
  year,
  countries = [],
}: {
  lang: string;
  siteText?: SiteText;
  year?: number;
  countries?: Country[];
}) {
  return (
    <Box as="footer" role="contentinfo" bg={pageBackground} color={{ base: 'gray.400', _dark: 'gray.500' }}>
      <Container maxW="none" px="0" pb={6}>
        <Box
          mx={{ base: 5, sm: 9, md: 14 }}
          pt={{ base: 10, md: 14 }}
          borderTopWidth="1px"
          borderTopColor={{ base: 'gray.300', _dark: 'gray.600' }}
        >
          <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" gap={{ base: 6, md: 10 }}>
            <Box>
              <ChakraLink
                asChild
                fontWeight="bold"
                color="inherit"
                textTransform="uppercase"
                fontSize="2xl"
                _hover={{ textDecoration: 'underline' }}
              >
                <Link href={`/${lang}`}>{t(siteText, 'footer_brand_text', lang)}</Link>
              </ChakraLink>
            </Box>
            <Stack
              as="nav"
              aria-label="Footer"
              direction={{ base: 'column', sm: 'row' }}
              gap={{ base: 6, md: 10 }}
              w={{ base: 'full', md: 'auto' }}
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
                links={countries.map(({ slug, name }) => ({
                  key: slug,
                  href: `/${lang}/locations/${slug}`,
                  label: name?.[toLanguageId(lang)] || name?.en || slug,
                }))}
              />
            </Stack>
          </Stack>
          <Text as="small" display="block" fontSize="xs" mt={10} pt={3.5}>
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
      <Text fontWeight="semibold" fontSize="md">
        {heading}
      </Text>
      {links.map(({ key, href, label }) => (
        <Box key={key}>
          <ChakraLink asChild fontSize="sm" color="inherit" _hover={{ textDecoration: 'underline' }}>
            <Link href={href}>{label}</Link>
          </ChakraLink>
        </Box>
      ))}
    </Stack>
  );
}

export function FooterSkeleton() {
  return (
    <Box as="footer" bg={pageBackground}>
      <Container maxW="none" px="0" pb={6}>
        <Box
          mx={{ base: 5, sm: 9, md: 14 }}
          pt={{ base: 10, md: 14 }}
          borderTopWidth="1px"
          borderTopColor={{ base: 'gray.300', _dark: 'gray.600' }}
        >
          <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" gap={{ base: 6, md: 10 }}>
            <Skeleton h="8" w="48" />
            <Stack direction={{ base: 'column', sm: 'row' }} gap={{ base: 6, md: 10 }} w={{ base: 'full', md: 'auto' }}>
              {[0, 1].map((i) => (
                <Stack key={i} gap={3} flex={{ sm: 1, md: 'none' }} minW={{ md: '40' }}>
                  <Skeleton h="5" w="24" />
                  {[0, 1, 2, 3].map((j) => (
                    <Skeleton key={j} h="4" w="32" />
                  ))}
                </Stack>
              ))}
            </Stack>
          </Stack>
          <Skeleton mt={10} h="3" w="56" />
        </Box>
      </Container>
    </Box>
  );
}

// Cached so it can be prerendered with the rest of the footer; it's at most a day late after New Year
async function getCurrentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

async function CmsFooter({ lang }: { lang: string }) {
  const [siteText, year, countries] = await Promise.all([getSiteText(), getCurrentYear(), getCountries()]);
  return <FooterContent lang={lang} siteText={siteText} year={year} countries={countries} />;
}

export function Footer({ lang }: { lang: string }) {
  return (
    <Suspense fallback={<FooterSkeleton />}>
      <CmsFooter lang={lang} />
    </Suspense>
  );
}
