import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { marketOf } from '@/lib/i18n';
import { pageMetadata } from '@/lib/metadata';
import { localesForMarkets } from '@/lib/routes';
import { localize } from '@/sanity/lib/localize';
import { getProject } from '@/sanity/lib/queries';
import { PageHeader } from '../../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = await getProject(marketOf(lang), slug);
  if (!project) return {};
  return pageMetadata({
    lang,
    path: `/projects/${slug}`,
    title: localize(project.title, lang),
    description: localize(project.summary, lang),
    image: project.image,
    available: localesForMarkets(project.markets),
  });
}

async function ProjectDetail({ params }: Pick<PageProps<'/[lang]/projects/[slug]'>, 'params'>) {
  const { lang, slug } = await params;
  const project = await getProject(marketOf(lang), slug);
  // Also covers projects published for other markets only
  if (!project) notFound();

  return (
    <main>
      <PageHeader
        params={params}
        crumbs={[
          { textKey: 'nav_home', href: '/' },
          { textKey: 'nav_projects', href: '/projects' },
          { text: localize(project.title, lang) },
        ]}
        bulletKey="home_projects_bullet"
        heading={{ text: localize(project.title, lang) }}
      />
      {project.image && (
        <div style={{ position: 'relative', aspectRatio: '16 / 9' }}>
          <Image src={project.image} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} priority />
        </div>
      )}
      <p>{localize(project.summary, lang)}</p>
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
