import { Badge, Box, DataList, Flex, Link as ChakraLink, Skeleton, SkeletonText, Text } from '@chakra-ui/react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LuArrowLeft } from 'react-icons/lu';
import { CmsImage as Image } from '@/components/ui/cms-image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { CopyLinkButton } from '@/components/ui/copy-link-button';
import { ImageGallery } from '@/components/ui/image-gallery';
import { RichText } from '@/components/ui/rich-text';
import { Section } from '@/components/ui/section';
import { pageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getProject } from '@/sanity/lib/queries';
import { getSiteText, t, type SiteTextKey } from '@/sanity/lib/siteText';
import { PageHeader, PageHeaderSkeleton } from '@/components/layout/page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return pageMetadata({
    lang,
    path: `/projects/${slug}`,
    title: localize(project.title, lang),
    description: localize(project.summary, lang),
    image: project.image,
  });
}

async function ProjectDetail({ params }: Pick<PageProps<'/[lang]/projects/[slug]'>, 'params'>) {
  const { lang, slug } = await params;
  const [project, siteText] = await Promise.all([getProject(slug), getSiteText()]);
  if (!project) notFound();

  const title = localize(project.title, lang);
  const summary = localize(project.summary, lang);
  const body = localizeBlocks(project.description ?? null, lang);
  const gallery = (project.gallery ?? []).map((image) => ({
    key: image._key,
    url: image.url,
    caption: localize(image.caption, lang),
  }));
  const country = project.country && countryName(project.country, lang);
  const details: { key: SiteTextKey; value: React.ReactNode }[] = [
    { key: 'projects_label_crossing_id', value: project.crossing_id },
    { key: 'projects_label_year', value: project.year },
    { key: 'projects_label_country', value: country },
    { key: 'projects_label_pipe_duct', value: project.pipe_duct },
    { key: 'projects_label_length', value: project.length != null && `${project.length.toLocaleString(lang)} m` },
    {
      key: 'projects_label_ground_conditions',
      value: project.ground_conditions?.length ? (
        <Flex wrap="wrap" gap="2" justify={{ base: 'flex-start', sm: 'flex-end' }}>
          {project.ground_conditions.map((condition) => (
            <Badge
              key={condition}
              colorPalette="yellow"
              variant="solid"
              bg="yellow.700"
              color="white"
              fontWeight="bold"
            >
              {condition}
            </Badge>
          ))}
        </Flex>
      ) : null,
    },
  ];

  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_projects', href: '/projects' }, { text: title }]}
        heading={{ text: title }}
      >
        <Flex
          justify="flex-start"
          align="center"
          gap="4"
          mt="6"
          fontWeight="bold"
          textTransform="uppercase"
          color="fg.muted"
        >
          {[project.country && countryName(project.country, lang), project.year].filter(Boolean).join(' · ')}
        </Flex>
        <Box mt="4">
          <CopyLinkButton
            labels={{
              button: t(siteText, 'common_copy_link', lang),
              success: t(siteText, 'common_copy_link_success', lang),
              error: t(siteText, 'common_copy_link_error', lang),
            }}
          />
        </Box>
      </PageHeader>
      <Section
        reveal={false}
        contentProps={{ direction: 'column', gap: { base: 8, sm: 10 }, py: { base: 10, sm: 14 } }}
      >
        {project.image && (
          <Box position="relative" w="full" maxW="4xl" aspectRatio="wide" bg="bg.muted" overflow="hidden" rounded="md">
            <Image
              src={project.image}
              alt=""
              fill
              priority
              sizes="(min-width: 56em) 896px, 100vw"
              style={{ objectFit: 'cover' }}
            />
          </Box>
        )}
        <DataList.Root
          orientation={{ base: 'vertical', sm: 'horizontal' }}
          maxW="4xl"
          gap={{ base: '4', sm: '0' }}
          divideY={{ base: '0px', sm: '1px' }}
          borderColor="border"
        >
          {details
            .filter((detail) => detail.value)
            .map((detail) => (
              <DataList.Item
                key={detail.key}
                display="flex"
                // The vertical variant's column direction isn't undone by the horizontal one, so set it per breakpoint
                flexDirection={{ base: 'column', sm: 'row' }}
                alignItems={{ base: 'flex-start', sm: 'center' }}
                justifyContent={{ sm: 'space-between' }}
                py={{ sm: '3' }}
                _first={{ pt: { sm: '0' } }}
                _last={{ pb: { sm: '0' } }}
              >
                <DataList.ItemLabel flexShrink="0" w={{ lg: '48' }}>
                  {t(siteText, detail.key, lang)}
                </DataList.ItemLabel>
                <DataList.ItemValue justifyContent={{ sm: 'flex-end' }} textAlign={{ sm: 'end' }}>
                  {detail.value}
                </DataList.ItemValue>
              </DataList.Item>
            ))}
        </DataList.Root>
        {summary && (
          <Text maxW="4xl" fontSize={{ base: 'lg', md: 'xl' }}>
            {summary}
          </Text>
        )}
        {body && <RichText value={body} maxW="4xl" fontSize={{ base: 'md', md: 'lg' }} lineHeight="tall" />}
      </Section>
      {gallery.length > 0 && (
        <Section reveal={false} contentProps={{ direction: 'column', align: 'flex-start', py: { base: 10, sm: 14 } }}>
          <ImageGallery
            images={gallery}
            labels={{
              gallery: t(siteText, 'common_gallery_label', lang),
              previous: t(siteText, 'common_previous', lang),
              next: t(siteText, 'common_next', lang),
              close: t(siteText, 'common_close', lang),
            }}
          />
        </Section>
      )}
      <Section
        reveal={false}
        contentProps={{ direction: 'column', align: 'flex-start', pt: 8, pb: { base: 14, sm: 20 } }}
      >
        <ChakraLink asChild fontWeight="bold" color="secondary.fg" _hover={{ textDecoration: 'underline' }}>
          <Link href={`/${lang}/projects#all-projects`}>
            <LuArrowLeft />
            {t(siteText, 'projects_back_to_all', lang)}
          </Link>
        </ChakraLink>
      </Section>
    </main>
  );
}

// Same layout as ProjectDetail, shown while the project loads
function ProjectSkeleton() {
  return (
    <main>
      <PageHeaderSkeleton crumbs={[{ text: '' }, { text: '' }, { text: '' }]}>
        <Flex justify="flex-start" align="center" gap="4" mt="6">
          <Skeleton h="4" w="16" />
          <Skeleton h="5" w="24" />
        </Flex>
        <Skeleton h="10" w="32" mt="4" />
      </PageHeaderSkeleton>
      <Section
        reveal={false}
        contentProps={{ direction: 'column', gap: { base: 8, sm: 10 }, py: { base: 10, sm: 14 } }}
      >
        <Skeleton w="full" maxW="4xl" aspectRatio="wide" rounded="md" />
        <SkeletonText noOfLines={4} h="5" gap="3" maxW="2xl" />
        <SkeletonText noOfLines={6} h="5" gap="3" maxW="4xl" />
      </Section>
    </main>
  );
}

export default function ProjectPage(props: PageProps<'/[lang]/projects/[slug]'>) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <ProjectDetail params={props.params} />
    </Suspense>
  );
}
