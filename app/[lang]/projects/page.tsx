import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { marketOf } from '@/lib/i18n';
import { fixedPageMetadata } from '@/lib/metadata';
import { localize } from '@/sanity/lib/localize';
import { getProjects } from '@/sanity/lib/queries';
import { PageHeader } from '../page-header';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'projects', '/projects', { headingKey: 'projects_heading', title: 'Projects' });
}

async function ProjectList({ params }: Pick<PageProps<'/[lang]/projects'>, 'params'>) {
  const { lang } = await params;
  const projects = (await getProjects(marketOf(lang))) ?? [];
  return (
    <ul>
      {projects.map((project) => (
        <li key={project._id}>
          <h2>
            <Link href={`/${lang}/projects/${project.slug}`}>{localize(project.title, lang)}</Link>
          </h2>
          <p>{localize(project.summary, lang)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function ProjectsPage(props: PageProps<'/[lang]/projects'>) {
  return (
    <main>
      <PageHeader
        params={props.params}
        crumbs={[{ textKey: 'nav_home', href: '/' }, { textKey: 'nav_projects' }]}
        bulletKey="home_projects_bullet"
        heading={{ textKey: 'home_projects_heading' }}
      />
      <Suspense>
        <ProjectList params={props.params} />
      </Suspense>
    </main>
  );
}
