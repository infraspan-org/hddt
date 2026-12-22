import type { Metadata } from 'next';
import { Sections } from '@/components/section';
import { fixedPageMetadata } from '@/lib/metadata';
import { AboutUs } from './about-us';
import { Capabilities } from './capabilities';
import { ContactUsSection } from './contact-us-section';
import { Locations } from './locations';
import { NewsSection } from './news-section';
import { ProjectsSection } from './projects-section';
import { Specialties } from './specialties';
import { Hero } from './hero';

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  return fixedPageMetadata(lang, 'home', '');
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params;
  return (
    <main>
      <Sections>
        <Hero lang={lang} />
        <AboutUs lang={lang} />
        <Locations lang={lang} accent />
        <Capabilities lang={lang} />
        <Specialties lang={lang} />
        <ProjectsSection lang={lang} />
        <NewsSection lang={lang} />
        <ContactUsSection lang={lang} />
      </Sections>
    </main>
  );
}
