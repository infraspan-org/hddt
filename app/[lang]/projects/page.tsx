import type { Metadata } from 'next';
import { Suspense } from 'react';
import { marketOf } from '@/lib/i18n';
import { localeAlternates } from '@/lib/routes';
import { localize } from '@/sanity/lib/localize';
import { getProjects } from '@/sanity/lib/queries';
import { PageHeading } from '../page-heading';

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params;
  return { title: 'Projects', alternates: localeAlternates(lang, '/projects') };
}

async function ProjectList({ params }: Pick<PageProps<'/[lang]/projects'>, 'params'>) {
  const { lang } = await params;
  const projects = (await getProjects(marketOf(lang))) ?? [];
  return (
    <ul>
      {projects.map((project) => (
        <li key={project._id}>
          <h2>{localize(project.title, lang)}</h2>
          <p>{localize(project.summary, lang)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function ProjectsPage(props: PageProps<'/[lang]/projects'>) {
  return (
    <main>
      <PageHeading params={props.params} textKey="projects_heading" />
      <Suspense>
        <ProjectList params={props.params} />
      </Suspense>
    </main>
  );
}
