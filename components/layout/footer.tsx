import { Box, Container, HStack, IconButton, Link as ChakraLink, Skeleton, Stack, Text } from '@chakra-ui/react';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { Suspense } from 'react';
import { FaFacebook, FaLinkedin, FaXTwitter } from 'react-icons/fa6';
import { LanguageSelect } from './language-select';
import { pageBackground } from '@/components/ui/section';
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
          mx={{ base: 5, md: 9, lg: 14 }}
          pt={{ base: 10, lg: 14 }}
          borderTopWidth="1px"
          borderTopColor={{ base: 'gray.300', _dark: 'gray.600' }}
        >
          <Stack direction={{ base: 'column', lg: 'row' }} justify="space-between" gap={{ base: 6, lg: 10 }}>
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
              <SocialLinks siteText={siteText} />
            </Box>
            <Stack
              as="nav"
              aria-label={t(siteText, 'footer_nav_label', lang)}
              direction={{ base: 'column', md: 'row' }}
              gap={{ base: 6, lg: 10 }}
              w={{ base: 'full', lg: 'auto' }}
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
              <LinkColumn
                heading={t(siteText, 'footer_staff_heading', lang)}
                links={[{ key: 'studio', href: '/studio', label: t(siteText, 'footer_staff_studio_link', lang) }]}
              />
            </Stack>
          </Stack>
          <Stack
            direction={{ base: 'column', lg: 'row' }}
            justify="space-between"
            align={{ lg: 'center' }}
            mt={10}
            gap={5}
          >
            <Box w={{ base: 'max-content', lg: 'auto' }} order={{ lg: 2 }}>
              <LanguageSelect lang={lang} label={t(siteText, 'nav_settings_language', lang)} />
            </Box>
            <Text as="small" display="block" fontSize="xs" pt={{ lg: 3.5 }}>
              © {year ? `${year} ` : ''}
              {t(siteText, 'footer_company_name', lang)}
            </Text>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
}

function SocialLinks({ siteText }: { siteText?: SiteText }) {
  const links = [
    { label: 'Facebook', href: siteText?.footer_facebook_url ?? '', icon: <FaFacebook /> },
    { label: 'LinkedIn', href: siteText?.footer_linkedin_url ?? '', icon: <FaLinkedin /> },
    { label: 'X', href: siteText?.footer_x_url ?? '', icon: <FaXTwitter /> },
  ].filter((link) => link.href);
  if (links.length === 0) return null;
  return (
    <HStack mt="4" gap="1" ml="-2">
      {links.map(({ label, href, icon }) => (
        <IconButton key={label} asChild variant="ghost" color="inherit" rounded="full" aria-label={label}>
          <a href={href!} target="_blank" rel="noopener noreferrer">
            {icon}
          </a>
        </IconButton>
      ))}
    </HStack>
  );
}

function LinkColumn({ heading, links }: { heading: string; links: { key: string; href: string; label: string }[] }) {
  return (
    <Stack gap={3} flex={{ md: 1, lg: 'none' }} minW={{ lg: '40' }}>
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
          mx={{ base: 5, md: 9, lg: 14 }}
          pt={{ base: 10, lg: 14 }}
          borderTopWidth="1px"
          borderTopColor={{ base: 'gray.300', _dark: 'gray.600' }}
        >
          <Stack direction={{ base: 'column', lg: 'row' }} justify="space-between" gap={{ base: 6, lg: 10 }}>
            <Stack gap="4">
              <Skeleton h="8" w="48" />
              <HStack gap="2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} boxSize="10" rounded="full" />
                ))}
              </HStack>
            </Stack>
            <Stack direction={{ base: 'column', md: 'row' }} gap={{ base: 6, lg: 10 }} w={{ base: 'full', lg: 'auto' }}>
              {[4, 4, 1].map((rows, i) => (
                <Stack key={i} gap={3} flex={{ md: 1, lg: 'none' }} minW={{ lg: '40' }}>
                  <Skeleton h="5" w="24" />
                  {Array.from({ length: rows }, (_, j) => (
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
