import { DataList } from '@chakra-ui/react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { Section } from '@/components/section';
import { RichText } from '@/components/rich-text';
import { pageMetadata } from '@/lib/metadata';
import { countryName } from '@/sanity/lib/countryCodes';
import { localize, localizeBlocks } from '@/sanity/lib/localize';
import { getProject } from '@/sanity/lib/queries';
import { getSiteText, t } from '@/sanity/lib/siteText';
import { PageHeader } from '../../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return pageMetadata({
    lang,
    path: `/projects/${slug}`,
    title: localize(project.title, lang),
    description: localize(project.summary, lang),
  });
}

async function ProjectDetail({ params }: Pick<PageProps<'/[lang]/projects/[slug]'>, 'params'>) {
  const { lang, slug } = await params;
  const [project, siteText] = await Promise.all([getProject(slug), getSiteText()]);
  if (!project) notFound();

  const details = [
    { key: 'projects_label_year', value: project.year },
    { key: 'projects_label_country', value: project.country && countryName(project.country, lang) },
    { key: 'projects_label_crossing_id', value: project.crossing_id },
    { key: 'projects_label_pipe', value: project.pipe },
    { key: 'projects_label_duct', value: project.duct },
    { key: 'projects_label_length', value: project.length != null && `${project.length.toLocaleString(lang)} m` },
    { key: 'projects_label_ground_conditions', value: project.ground_conditions?.join(', ') },
  ] as const;

  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[
          { textKey: 'nav_home', href: '/' },
          { textKey: 'nav_projects', href: '/projects' },
          { text: localize(project.title, lang) },
        ]}
        heading={{ text: localize(project.title, lang) }}
      />
      <Section reveal={false} contentProps={{ direction: 'column', gap: 8, py: { base: 10, sm: 14 } }}>
        <DataList.Root orientation="horizontal" maxW="2xl">
          {details
            .filter((detail) => detail.value)
            .map((detail) => (
              <DataList.Item key={detail.key}>
                <DataList.ItemLabel>{t(siteText, detail.key, lang)}</DataList.ItemLabel>
                <DataList.ItemValue>{detail.value}</DataList.ItemValue>
              </DataList.Item>
            ))}
        </DataList.Root>
        <p>{localize(project.summary, lang)}</p>
        <RichText value={localizeBlocks(project.description ?? null, lang)} />
      </Section>
    </main>
  );
}

export default function ProjectPage(props: PageProps<'/[lang]/projects/[slug]'>) {
  return (
    <Suspense>
      <ProjectDetail params={props.params} />
    </Suspense>
  );
}
