import { Box, Flex, Grid, Heading, Link as ChakraLink, Skeleton, SkeletonText, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { CmsImage as Image } from '@/components/cms-image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ListEmptyState } from '@/components/list-empty-state';
import { RichText } from '@/components/rich-text';
import { Section } from '@/components/section';
import { pageMetadata } from '@/lib/metadata';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getCountry, getOperationFeaturedProjects, getOperationProjects } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { ProjectCard } from '../../project-card';
import { PageHeader, PageHeaderSkeleton } from '../../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/locations/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const country = await getCountry(slug);
  if (!country) return {};
  return pageMetadata({
    lang,
    path: `/locations/${slug}`,
    title: localize(country.name, lang),
    description: localize(country.summary, lang),
    image: country.image,
  });
}

async function CountryProjects({ lang, countryId }: { lang: string; countryId: string }) {
  const [featured, projects, siteText] = await Promise.all([
    getOperationFeaturedProjects(countryId),
    getOperationProjects(countryId),
    getSiteText(),
  ]);
  return (
    <Flex direction="column" gap="3" mt="10">
      <Heading as="h2" size="xl">
        {t(siteText, 'nav_projects', lang)}
      </Heading>
      {projects.length === 0 ? (
        <ListEmptyState
          title={t(siteText, 'projects_country_empty', lang, t(siteText, 'projects_empty', lang, 'No projects yet.'))}
        />
      ) : featured.length > 0 ? (
        <Grid mt="3" gap="6" templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}>
          {featured.map((project) => (
            <ProjectCard key={project._id} project={project} lang={lang} siteText={siteText} />
          ))}
        </Grid>
      ) : (
        projects.map((project) => (
          <ChakraLink asChild key={project._id} fontWeight="bold" w="fit-content">
            <Link href={`/${lang}/projects/${project.slug}`}>{localize(project.title, lang)}</Link>
          </ChakraLink>
        ))
      )}
    </Flex>
  );
}

async function CountryDetail({ params }: Pick<PageProps<'/[lang]/locations/[slug]'>, 'params'>) {
  const { lang, slug } = await params;
  const country = await getCountry(slug);
  if (!country) notFound();
  const name = localize(country.name, lang);
  const summary = localize(country.summary, lang);

  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_locations' }, { text: name }]}
        heading={{ text: name }}
      >
        {summary && (
          <Text fontSize="2xl" mt={{ base: '6', md: '8' }}>
            {summary}
          </Text>
        )}
      </PageHeader>
      <Section contentProps={{ direction: 'column', pb: { base: 14, sm: 20 } }}>
        {country.image && (
          <Box position="relative" aspectRatio={16 / 9} rounded="lg" overflow="hidden" mb="8">
            <Image src={country.image} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} priority />
          </Box>
        )}
        <Box fontSize={{ base: 'lg', md: 'xl' }} lineHeight="tall">
          <RichText value={localizeBlocks(country.content, lang)} />
        </Box>
        <Suspense fallback={<SkeletonText noOfLines={3} h="5" gap="3" mt="10" />}>
          <CountryProjects lang={lang} countryId={country._id} />
        </Suspense>
      </Section>
    </main>
  );
}

function CountrySkeleton() {
  return (
    <main>
      <PageHeaderSkeleton crumbs={[{ text: '' }, { text: '' }, { text: '' }]} />
      <Section contentProps={{ direction: 'column', pb: { base: 14, sm: 20 } }}>
        <Skeleton aspectRatio={16 / 9} rounded="lg" mb="8" />
        <SkeletonText noOfLines={6} h="5" gap="3" />
      </Section>
    </main>
  );
}

export default function LocationPage(props: PageProps<'/[lang]/locations/[slug]'>) {
  return (
    <Suspense fallback={<CountrySkeleton />}>
      <CountryDetail params={props.params} />
    </Suspense>
  );
}
